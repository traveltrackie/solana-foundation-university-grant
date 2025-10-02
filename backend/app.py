from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import json
import uuid
import time
import logging
import hashlib
import base64
from datetime import datetime
from pathlib import Path
from dotenv import load_dotenv
import boto3
from botocore.exceptions import ClientError
import threading

# Import schedule with error handling
try:
    import schedule
    SCHEDULE_AVAILABLE = True
except ImportError:
    SCHEDULE_AVAILABLE = False
    # Logger will be initialized later, so we'll log this after logger setup

# Solana imports
try:
    from solana.rpc.api import Client as SolanaClient
    from solders.keypair import Keypair
    from solders.pubkey import Pubkey as PublicKey
    from solana.transaction import Transaction
    from spl.token.instructions import transfer_checked, TransferCheckedParams
    from spl.token.client import Token
    from spl.token.constants import TOKEN_PROGRAM_ID, MINT_LEN
    from solders.instruction import Instruction
    from solders.message import MessageV0
    from solders.transaction import VersionedTransaction
    import base58
    from solders.system_program import create_account, CreateAccountParams
    from spl.token.instructions import initialize_mint, mint_to, InitializeMintParams, MintToParams


    SOLANA_IMPORTS_AVAILABLE = True
    print("✅ Solana packages imported successfully")
except ImportError as e:
    print(f"❌ Solana packages not available: {e}")
    SOLANA_IMPORTS_AVAILABLE = False

# Load environment variables
load_dotenv()

# Frontend URL configuration
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:3000")

# Production frontend URL
PRODUCTION_FRONTEND_URL = "https://tudublin-grangegorman.kojable.com"

# Environment detection
IS_PRODUCTION = os.getenv("FLASK_ENV") == "production" or os.getenv("NODE_ENV") == "production"


# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize Flask app
app = Flask(__name__)
# Configure CORS based on environment
if IS_PRODUCTION:
    # Production CORS - specific origins
    allowed_origins = [PRODUCTION_FRONTEND_URL, "https://api.tudublin-grangegorman.kojable.com"]
    CORS(app, origins=allowed_origins, supports_credentials=True, 
         allow_headers=['Content-Type', 'Authorization', 'X-Requested-With'],
         methods=['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'])
    logger.info(f"Production CORS configured for origins: {allowed_origins}")
else:
    # Development CORS - more permissive
    CORS(app, origins=[FRONTEND_URL, PRODUCTION_FRONTEND_URL, "https://api.tudublin-grangegorman.kojable.com"], 
         supports_credentials=True)
    logger.info(f"Development CORS configured for origins: {[FRONTEND_URL, PRODUCTION_FRONTEND_URL, 'https://api.tudublin-grangegorman.kojable.com']}")

# Handle preflight OPTIONS requests
@app.before_request
def handle_preflight():
    if request.method == "OPTIONS":
        response = jsonify({})
        response.headers.add("Access-Control-Allow-Origin", "*")
        response.headers.add('Access-Control-Allow-Headers', "*")
        response.headers.add('Access-Control-Allow-Methods', "*")
        return response

# AWS Configuration
AWS_REGION = os.getenv("AWS_REGION")
DYNAMODB_TABLE_NAME_ENV = os.getenv("DYNAMODB_TABLE_NAME")
S3_BUCKET_NAME_ENV = os.getenv("S3_BUCKET_NAME")

# Check for AWS credentials (optional - can use IAM roles or default credential chain)
AWS_ACCESS_KEY_ID = os.getenv("AWS_ACCESS_KEY_ID")
AWS_SECRET_ACCESS_KEY = os.getenv("AWS_SECRET_ACCESS_KEY")

# Check if AWS should be enabled based on environment variable and required config
AWS_ENABLED_ENV = os.getenv("AWS_ENABLED", "false").lower() == "true"

# Only enable AWS if explicitly enabled and we have required config
AWS_ENABLED = bool(
    AWS_ENABLED_ENV
    and AWS_REGION
    and DYNAMODB_TABLE_NAME_ENV
    and S3_BUCKET_NAME_ENV
)

if AWS_ENABLED:
    try:
        # Setup AWS session - use explicit credentials if provided, otherwise use default credential chain
        if AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY:
            logger.info("Using explicit AWS credentials from environment variables")
            boto3.setup_default_session(
                region_name=AWS_REGION,
                aws_access_key_id=AWS_ACCESS_KEY_ID,
                aws_secret_access_key=AWS_SECRET_ACCESS_KEY,
            )
        else:
            logger.info("Using AWS default credential chain (IAM roles, instance metadata, etc.)")
            boto3.setup_default_session(region_name=AWS_REGION)
        
        # Initialize AWS clients
        dynamodb = boto3.resource("dynamodb")
        s3_client = boto3.client("s3")

        # Test the connections
        logger.info("Testing DynamoDB connection...")
        table = dynamodb.Table(DYNAMODB_TABLE_NAME_ENV)
        table.load()  # This will fail if credentials are invalid or table doesn't exist
        logger.info(f"✅ DynamoDB table '{DYNAMODB_TABLE_NAME_ENV}' is accessible")

        logger.info("Testing S3 connection...")
        s3_client.head_bucket(Bucket=S3_BUCKET_NAME_ENV)
        logger.info(f"✅ S3 bucket '{S3_BUCKET_NAME_ENV}' is accessible")

        s3_bucket = S3_BUCKET_NAME_ENV
        logger.info("🎉 AWS services initialized and tested successfully")
        
    except Exception as e:
        AWS_ENABLED = False
        logger.error(f"❌ Failed to initialize AWS services: {str(e)}")
        logger.error(f"   Error type: {type(e).__name__}")
        if hasattr(e, 'response'):
            logger.error(f"   AWS Error Code: {e.response.get('Error', {}).get('Code', 'Unknown')}")
        logger.info("🔄 Falling back to local file storage")
else:
    if not AWS_ENABLED_ENV:
        logger.info("AWS disabled via AWS_ENABLED=false. Using local file storage for game state.")
    else:
        missing_config = []
        if not AWS_REGION:
            missing_config.append('AWS_REGION')
        if not DYNAMODB_TABLE_NAME_ENV:
            missing_config.append('DYNAMODB_TABLE_NAME')
        if not S3_BUCKET_NAME_ENV:
            missing_config.append('S3_BUCKET_NAME')
        logger.warning(f"AWS enabled but missing configuration: {', '.join(missing_config)}")
        logger.info("Using local file storage for game state.")


# Local storage functions
def ensure_local_sessions_dir_exists():
    """Create the local sessions directory if it doesn't exist."""
    try:
        LOCAL_SESSIONS_DIR.mkdir(parents=True, exist_ok=True)
        logger.info(f"Ensured local sessions directory exists: {LOCAL_SESSIONS_DIR}")
    except OSError as e:
        logger.error(
            f"Could not create local sessions directory {LOCAL_SESSIONS_DIR}: {e}"
        )


# Local sessions directory
# Prioritize environment variable, then default to 'local_sessions'
local_sessions_path_str = os.getenv("LOCAL_SESSIONS_DIR", "local_sessions")
LOCAL_SESSIONS_DIR = Path(local_sessions_path_str)

# Ensure this directory is created at startup if not using AWS for storage
if not AWS_ENABLED:
    ensure_local_sessions_dir_exists()
    # Ensure the selfies subdirectory also exists if we are using local storage for it
    (LOCAL_SESSIONS_DIR / "selfies").mkdir(parents=True, exist_ok=True)

# Token reward constants
TOKEN_REWARD_ARRIVED = 10
TOKEN_REWARD_CORRECT_FIRST_TRY = 20
TOKEN_REWARD_CORRECT_LATER_TRY = 10
TOKEN_REWARD_COMPLETING_STOP = 25
TOKEN_REWARD_COMPLETING_JOURNEY = 100
TOKEN_REWARD_SELFIE = 50
TOKEN_PENALTY_HINT_1 = 5
TOKEN_PENALTY_HINT_2 = 10
TOKEN_PENALTY_HINT_3 = 15
TOKEN_PENALTY_SKIP_PUZZLE = 50


# Initialize Solana client
def initialize_solana():
    """Initialize Solana client with proper error handling and validation"""
    global SOLANA_ENABLED, solana_client, sender_keypair

    # Check if imports are available
    if not SOLANA_IMPORTS_AVAILABLE:
        logger.warning("Solana disabled - required packages not properly imported")
        SOLANA_ENABLED = False
        return False

    # Check required environment variables
    required_vars = {
        "SOLANA_RPC_URL": SOLANA_RPC_URL,
        "TOKEN_MINT_ADDRESS": TOKEN_MINT_ADDRESS,
    }

    missing_vars = [var for var, value in required_vars.items() if not value]

    if missing_vars:
        logger.warning(
            f"Solana disabled - missing environment variables: {missing_vars}"
        )
        SOLANA_ENABLED = False
        return False

    try:
        # Initialize connection
        solana_client = SolanaClient(SOLANA_RPC_URL)
        logger.info(f"Solana RPC URL: {SOLANA_RPC_URL}")

        # Test connection
        try:
            health = solana_client.get_health()
            logger.info(f"Solana connection healthy: {health}")
        except Exception as e:
            logger.warning(f"Solana health check failed (but continuing): {e}")

        # Validate token mint address
        try:
            mint_pubkey = PublicKey.from_string(TOKEN_MINT_ADDRESS)
            logger.info(f"Token mint address validated: {TOKEN_MINT_ADDRESS}")

            # Try to get mint info (optional - don't fail if this doesn't work)
            try:
                from solders.rpc.responses import GetAccountInfoResp

                mint_info = solana_client.get_account_info(mint_pubkey)
                if hasattr(mint_info, "value") and mint_info.value:
                    logger.info("Token mint found on blockchain")
                else:
                    logger.warning("Token mint not found on blockchain (might be new)")
            except Exception as e:
                logger.warning(f"Could not verify token mint on blockchain: {e}")

        except Exception as e:
            logger.error(f"Invalid token mint address format: {e}")
            SOLANA_ENABLED = False
            return False

        # Initialize sender keypair if private key is provided
        global sender_pubkey
        if SENDER_PRIVATE_KEY:
            try:
                # Handle different private key formats
                if isinstance(SENDER_PRIVATE_KEY, str):
                    if SENDER_PRIVATE_KEY.startswith(
                        "["
                    ) and SENDER_PRIVATE_KEY.endswith("]"):
                        # Array format: [1,2,3,...]
                        sender_list = eval(SENDER_PRIVATE_KEY)
                        sender_bytes = bytes(sender_list)
                    else:
                        # Base58 format
                        import base58

                        sender_bytes = base58.b58decode(SENDER_PRIVATE_KEY)
                else:
                    sender_bytes = SENDER_PRIVATE_KEY

                sender_keypair = Keypair.from_bytes(sender_bytes)
                sender_pubkey = sender_keypair.pubkey()
                logger.info(f"Sender keypair initialized: {sender_pubkey}")
            except Exception as e:
                logger.warning(f"Failed to initialize sender keypair: {e}")
                sender_keypair = None
                sender_pubkey = None
        else:
            logger.info("No sender private key provided - read-only mode")
            sender_keypair = None
            sender_pubkey = None

        SOLANA_ENABLED = True
        logger.info("✅ Solana client initialized successfully")
        return True

    except Exception as e:
        logger.error(f"❌ Failed to initialize Solana client: {str(e)}")
        SOLANA_ENABLED = False
        return False


# Updated Solana configuration section
SOLANA_RPC_URL = os.getenv("SOLANA_RPC_URL")
TOKEN_MINT_ADDRESS = os.getenv("TOKEN_MINT_ADDRESS")
TOKEN_DECIMALS = 6
SENDER_PRIVATE_KEY = os.getenv("SENDER_PRIVATE_KEY")
RECEIVER_WALLET_ADDRESS = os.getenv("RECEIVER_WALLET_ADDRESS")

# Initialize Solana client
solana_client = None
sender_keypair = None
sender_pubkey = None
SOLANA_ENABLED = False

# Call initialization
initialize_solana()


def run_scheduled_tasks():
    """Run scheduled maintenance tasks in background"""
    if not SCHEDULE_AVAILABLE:
        return
        
    while True:
        schedule.run_pending()
        time.sleep(60)  # Check every minute


def setup_scheduled_tasks():
    """Setup scheduled maintenance tasks"""
    if not SCHEDULE_AVAILABLE:
        logger.warning("Schedule package not available - skipping scheduled tasks setup")
        return
        
    if AWS_ENABLED:
        # Schedule session cleanup every 6 hours
        schedule.every(6).hours.do(cleanup_expired_sessions)
        
        # Schedule backup every day at 2 AM
        schedule.every().day.at("02:00").do(backup_session_data)
        
        logger.info("Scheduled tasks configured: cleanup every 6 hours, backup daily at 2 AM")
        
        # Start background thread for scheduled tasks
        scheduler_thread = threading.Thread(target=run_scheduled_tasks, daemon=True)
        scheduler_thread.start()
        logger.info("Background scheduler started")
    else:
        logger.info("AWS not enabled, skipping scheduled tasks setup")


# Setup scheduled tasks
setup_scheduled_tasks()


def save_mint_keypair(keypair):
    """Save mint keypair to a file"""
    try:
        with open("mint_keypair.json", "w") as f:
            f.write(keypair.to_json())
        logger.info("Mint keypair saved to mint_keypair.json")
    except IOError as e:
        logger.error(f"Failed to save mint keypair: {e}")


def load_mint_keypair():
    """Load mint keypair from a file"""
    try:
        if os.path.exists("mint_keypair.json"):
            with open("mint_keypair.json", "r") as f:
                keypair_data = f.read()
                keypair = Keypair.from_json(keypair_data)
                logger.info("Mint keypair loaded from mint_keypair.json")
                return keypair
    except Exception as e:
        logger.error(f"Failed to load mint keypair: {e}")
    return None


def get_or_create_token_account(client, token_mint, owner_pubkey, payer_keypair):
    """Get existing token account or create a new one"""
    try:
        # Get token accounts owned by the user for this mint
        token_accounts = client.get_token_accounts_by_owner(
            owner_pubkey, {"mint": token_mint}
        )

        if token_accounts.value:
            # Return the first token account found
            return PublicKey.from_string(token_accounts.value[0].pubkey)
        else:
            # Need to create a new token account
            logger.info(f"Creating new token account for {owner_pubkey}")

            # Use SPL Token client to create account
            token = Token(client, token_mint, TOKEN_PROGRAM_ID, payer_keypair)

            # Create associated token account
            token_account = token.create_associated_token_account(owner_pubkey)
            logger.info(f"Created token account: {token_account}")
            return token_account

    except Exception as e:
        logger.error(f"Error getting/creating token account: {e}")
        raise e


@app.route("/api/solana/mint_token", methods=["POST"])
def mint_token():
    """Mint a new SPL token (one-time operation)"""
    global TOKEN_MINT_ADDRESS
    if not SOLANA_ENABLED or not sender_keypair:
        return jsonify({"success": False, "error": "Solana not configured for minting"}), 400

    # Check if mint already exists
    existing_keypair = load_mint_keypair()
    if existing_keypair:
        TOKEN_MINT_ADDRESS = str(existing_keypair.pubkey())
        return jsonify({
            "success": True,
            "status": "existing",
            "mint_address": TOKEN_MINT_ADDRESS,
            "explorer_url": f"https://explorer.solana.com/address/{TOKEN_MINT_ADDRESS}?cluster=devnet"
        })

    try:
        mint_keypair = Keypair()
        mint_pubkey = mint_keypair.pubkey()
        TOKEN_MINT_ADDRESS = str(mint_pubkey)

        # Lamports for mint account
        lamports = solana_client.get_minimum_balance_for_rent_exemption(MINT_LEN).value

        # Transaction to create and initialize mint
        transaction = Transaction()
        transaction.add(
            create_account(
                CreateAccountParams(
                    from_pubkey=sender_keypair.pubkey(),
                    new_account_pubkey=mint_pubkey,
                    lamports=lamports,
                    space=MINT_LEN,
                    program_id=TOKEN_PROGRAM_ID,
                )
            )
        )
        transaction.add(
            initialize_mint(
                InitializeMintParams(
                    program_id=TOKEN_PROGRAM_ID,
                    mint=mint_pubkey,
                    decimals=TOKEN_DECIMALS,
                    mint_authority=sender_keypair.pubkey(),
                    freeze_authority=sender_keypair.pubkey(),
                )
            )
        )

        # Sign and send transaction
        result = solana_client.send_transaction(transaction, sender_keypair, mint_keypair)
        tx_id = result.value
        solana_client.confirm_transaction(tx_id)

        save_mint_keypair(mint_keypair)

        return jsonify({
            "success": True,
            "status": "created",
            "transaction_id": str(tx_id),
            "mint_address": TOKEN_MINT_ADDRESS,
            "explorer_url": f"https://explorer.solana.com/tx/{tx_id}?cluster=devnet"
        })

    except Exception as e:
        logger.error(f"Token minting failed: {e}")
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/api/health", methods=["GET"])
def health_check():
    """Health check endpoint to verify backend status"""
    try:
        # Detailed AWS status
        aws_status = {
            "enabled": AWS_ENABLED,
            "region": AWS_REGION,
            "dynamodb_table": DYNAMODB_TABLE_NAME_ENV,
            "s3_bucket": S3_BUCKET_NAME_ENV,
            "credentials_method": "explicit" if (AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY) else "default_chain",
            "has_explicit_credentials": bool(AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY)
        }
        
        # Test AWS connectivity if enabled
        if AWS_ENABLED:
            try:
                # Quick DynamoDB test
                table = dynamodb.Table(DYNAMODB_TABLE_NAME_ENV)
                table.load()
                aws_status["dynamodb_status"] = "connected"
            except Exception as e:
                aws_status["dynamodb_status"] = f"error: {str(e)}"
            
            try:
                # Quick S3 test
                s3_client.head_bucket(Bucket=S3_BUCKET_NAME_ENV)
                aws_status["s3_status"] = "connected"
            except Exception as e:
                aws_status["s3_status"] = f"error: {str(e)}"
        
        response = jsonify({
            "success": True,
            "status": "healthy",
            "timestamp": datetime.now().isoformat(),
            "services": {
                "aws": aws_status,
                "solana_enabled": SOLANA_ENABLED,
                "local_storage": not AWS_ENABLED
            }
        })
        # Add explicit CORS headers for production
        response.headers.add('Access-Control-Allow-Origin', '*')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
        response.headers.add('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS')
        return response
    except Exception as e:
        logger.error(f"Health check failed: {str(e)}")
        return jsonify({
            "success": False,
            "status": "unhealthy",
            "error": str(e)
        }), 500

@app.route("/health", methods=["GET"])
def simple_health_check():
    """Simple health check endpoint (alias for /api/health)"""
    return jsonify({"status": "healthy", "timestamp": datetime.now().isoformat()})

@app.route("/api/solana/status", methods=["GET"])
def solana_status():
    """Get Solana service status and configuration"""
    try:
        status_info = {
            "success": True,
            "solana_enabled": SOLANA_ENABLED,
            "solana_imports_available": SOLANA_IMPORTS_AVAILABLE,
            "rpc_url": SOLANA_RPC_URL if SOLANA_ENABLED else None,
            "token_mint": TOKEN_MINT_ADDRESS if SOLANA_ENABLED else None,
            "sender_configured": "sender_keypair" in globals()
            and sender_keypair is not None,
            "connection_healthy": False,
            "required_env_vars": ["SOLANA_RPC_URL", "TOKEN_MINT_ADDRESS"],
            "optional_env_vars": ["SENDER_PRIVATE_KEY", "RECEIVER_WALLET_ADDRESS"],
        }

        # Test connection if enabled
        if SOLANA_ENABLED and "solana_client" in globals() and solana_client:
            try:
                # Simple connection test
                version = solana_client.get_version()
                status_info["connection_healthy"] = True
                status_info["solana_version"] = str(version)
            except Exception as e:
                status_info["connection_error"] = str(e)

        return jsonify(status_info)
    except Exception as e:
        logger.error(f"Error getting Solana status: {str(e)}")
        return (
            jsonify({"success": False, "error": str(e), "solana_enabled": False}),
            500,
        )


def load_game_data():
    """
    Load game data from shared file with multiple fallback options.
    Priority:
    1. shared/gameData.js (JavaScript module format)
    2. shared/gameData.json (JSON format)
    3. shared/data/gameData.json (Alternative path)
    4. Hardcoded fallback data
    """

    # Get the project root directory (parent of backend folder)
    current_dir = Path(__file__).parent
    project_root = current_dir.parent

    # Define possible paths for game data
    possible_paths = [
        project_root / "shared" / "gameData.js",
        project_root / "shared" / "gameData.json",
        project_root / "shared" / "data" / "gameData.json",
        current_dir / "data" / "gameData.json",  # Local backend data folder
        project_root / "frontend" / "src" / "data" / "gameData.json",  # Frontend data
    ]

    logger.info("Attempting to load game data from shared sources...")

    # Try each path in order
    for data_path in possible_paths:
        try:
            if data_path.exists():
                logger.info(f"Found game data file at: {data_path}")

                with open(data_path, "r", encoding="utf-8") as f:
                    content = f.read()

                # Handle JavaScript module format (.js files)
                if data_path.suffix == ".js":
                    game_data = parse_javascript_gamedata(content)
                else:
                    # Handle JSON format
                    game_data = json.loads(content)

                # Validate the loaded data
                if validate_game_data_structure(game_data):
                    logger.info(f"Successfully loaded game data from {data_path}")
                    logger.info(
                        f"Loaded {len(game_data.get('locations', []))} locations"
                    )
                    return game_data
                else:
                    logger.warning(f"Invalid game data structure in {data_path}")

        except json.JSONDecodeError as e:
            logger.error(f"JSON parsing error in {data_path}: {e}")
        except Exception as e:
            logger.error(f"Error loading game data from {data_path}: {e}")

    # If all file loading attempts fail, use hardcoded fallback
    logger.warning(
        "Could not load game data from any shared file, using hardcoded fallback"
    )
    return get_fallback_game_data()


def parse_javascript_gamedata(content):
    """
    Parse JavaScript module format game data.
    Handles: export const GAME_DATA = { ... }
    """
    try:
        # Remove JavaScript syntax to extract JSON
        # Look for GAME_DATA or gameData export
        lines = content.split("\n")
        json_start = -1
        brace_count = 0
        json_content = ""

        for i, line in enumerate(lines):
            # Look for the start of the data object
            if ("GAME_DATA" in line or "gameData" in line) and "{" in line:
                # Find where the JSON object starts
                start_idx = line.find("{")
                if start_idx != -1:
                    json_start = i
                    json_content = line[start_idx:]
                    brace_count = json_content.count("{") - json_content.count("}")
                    break

        if json_start == -1:
            raise ValueError("Could not find GAME_DATA object in JavaScript file")

        # Continue reading until we have a complete JSON object
        for i in range(json_start + 1, len(lines)):
            line = lines[i]
            # Skip export statements and semicolons at the end
            if line.strip().startswith("export") or line.strip() == "};":
                if brace_count <= 0:
                    break
                continue

            json_content += "\n" + line
            brace_count += line.count("{") - line.count("}")

            if brace_count <= 0:
                break

        # Clean up the JSON content
        json_content = json_content.strip()
        if json_content.endswith("};"):
            json_content = json_content[:-1]  # Remove trailing semicolon
        if json_content.endswith("}"):
            # Good, we have a complete object
            pass

        # Parse the JSON
        game_data = json.loads(json_content)
        return game_data

    except Exception as e:
        logger.error(f"Error parsing JavaScript game data: {e}")
        # Try a more aggressive approach - extract everything between first { and last }
        try:
            start = content.find("{")
            end = content.rfind("}")
            if start != -1 and end != -1 and end > start:
                json_content = content[start : end + 1]
                # Remove any trailing JavaScript syntax
                json_content = json_content.replace("};", "}")
                return json.loads(json_content)
        except:
            pass

        raise ValueError(f"Could not parse JavaScript game data: {e}")


def validate_game_data_structure(game_data):
    """
    Validate that the game data has the required structure.
    """
    try:
        if not isinstance(game_data, dict):
            return False

        # Check for locations array
        if "locations" not in game_data:
            logger.error("Game data missing 'locations' key")
            return False

        locations = game_data["locations"]
        if not isinstance(locations, list) or len(locations) == 0:
            logger.error("Game data 'locations' must be a non-empty array")
            return False

        # Validate each location has required fields
        required_location_fields = ["id", "name", "description", "puzzle"]
        for i, location in enumerate(locations):
            if not isinstance(location, dict):
                logger.error(f"Location {i} is not an object")
                return False

            for field in required_location_fields:
                if field not in location:
                    logger.error(f"Location {i} missing required field: {field}")
                    return False

            # Validate puzzle structure
            puzzle = location["puzzle"]
            if not isinstance(puzzle, dict):
                logger.error(f"Location {i} puzzle is not an object")
                return False

            required_puzzle_fields = ["question", "answer", "options", "hints"]
            for field in required_puzzle_fields:
                if field not in puzzle:
                    logger.error(f"Location {i} puzzle missing required field: {field}")
                    return False

            # Validate puzzle arrays
            if not isinstance(puzzle["options"], list) or len(puzzle["options"]) == 0:
                logger.error(f"Location {i} puzzle options must be a non-empty array")
                return False

            if not isinstance(puzzle["hints"], list) or len(puzzle["hints"]) == 0:
                logger.error(f"Location {i} puzzle hints must be a non-empty array")
                return False

        logger.info("Game data structure validation passed")
        return True

    except Exception as e:
        logger.error(f"Error validating game data structure: {e}")
        return False


def get_fallback_game_data():
    """
    Hardcoded fallback game data in case all file loading fails.
    """
    return {
  "locations": [
      {
          "id": 0,
          "name": "Students' Union",
          "type": "location_intro",
          "character": "Koj",
          "description": "This is the Students' Union. They organize events, keep students informed, and advocate for our needs—like getting microwaves on campus!",
          "task": {
              "character": "Koj",
              "introduction": "I used to hang out here all the time. For your next clue, find how many Vice Presidents are there in TU Student Union.I frequented this spot. Next clue: find the number of Vice Presidents in TU Student Union.",
              "question": "Visit [this link](https://tudublinsu.ie/your-union/meet-team) and count VPs",
              "answer": "7",
              "type": "keypad",
              "completion_message": "I'll contact these officers when required!",
              "hints": [
                  "Examine the titles located beneath the photographs.",
                  "Review their titles and collaborate as a team",
                  "The answer is 4+3"
              ]
          },
          "directions": {
              "mazeMapsUrl": "https://link.mazemap.com/Mm35NVlH"
          },
          "advertisement": {
              "id": "su_services_ad",
              "title": "Students' Union Services",
              "type": "interactive",
              "content": {
                  "headline": "Get Involved Today!",
                  "description": "Join societies, attend events, get support.",
                  "image": "/assets/images/ads/tudublinsu_insta.png",
                  "callToAction": "Visit SU desk!",
                  "interactiveElements": [
                      {
                          "type": "button",
                          "text": "Instagram",
                          "action": "external_link",
                          "url": "https://www.instagram.com/tudublinsu/",
                          "tokenReward": 50
                      }
                  ]
              },
              "campusRelevant": True,
              "studentOriented": True
          }
      },
      {
          "id": 1,
          "name": "Creative Building - Music",
          "type": "location_intro",
          "character": "Koj",
          "description": "You've arrived at the creative building. TU Dublin School of Art and Design: Ireland's leading art and design educator.",
          "task": {
              "character": "Koj",
              "introduction": "I didn't study computer science here (that was in Central), but I made good friends.",
              "question": " How many floors does music take up + Number of water fountains on floor 0 + Number of printers on floor 5",
              "answer": "6",
              "type": "keypad",
              "completion_message": "Glad for the water fountains! Off to the next spot.",
              "hints": [
                  "Check the directory for music's levels.",
                  "Ground floor thirst quencher is singular.",
                  "The top floor has printing pairs."
              ]
          },
          "directions": {
              "mazeMapsUrl": "https://link.mazemap.com/23GXMyhs"
          },
          "advertisement": {
              "id": "superteam_ad",
              "title": "Superteam Ireland",
              "type": "interactive",
              "content": {
                  "headline": "Superteam Ireland",
                  "description": "Expanding the Solana ecosystem in Ireland.",
                  "image": "/assets/images/ads/superteam_irl.png",
                  "callToAction": "Explore Bento!",
                  "interactiveElements": [
                      {
                          "type": "button",
                          "text": "Bento",
                          "action": "external_link",
                          "url": "https://bento.me/superteamie",
                          "tokenReward": 50
                      }
                  ]
              },
              "campusRelevant": True,
              "studentOriented": True
          }
      },
      {
          "id": 2,
          "name": "Common Room",
          "type": "location_intro",
          "character": "Koj",
          "description": "Bradogue offers a pool table, a ping pong table, and the Student Advice and Advocacy service.",
          "task": {
              "character": "Koj",
              "introduction": "I used the facilities for pool and table tennis. The Student Advice office was incredibly helpful, quickly resolving my SUSI application issues. It embodies mutual support.",
              "question": "The code is the number of defibrillators in Grangegorman + the room number for student advice!",
              "answer": "23",
              "type": "keypad",
              "completion_message": "Hopefully unnecessary, but good to know they're everywhere. Next spot!",
              "hints": [
                  "It's the number of chromosome pairs humans inherit from parents. ",
                  "This number was famously worn by basketball legend Michael Jordan.",
                  "It is the ninth prime number in mathematics."
              ]
          },
          "directions": {
              "mazeMapsUrl": "https://link.mazemap.com/sMOfgjlz"
          },
          "advertisement": {
              "id": "kojable_ad",
              "title": "AI Search Optimization",
              "type": "interactive",
              "content": {
                  "headline": "Future of Search is AI",
                  "description": "Your business deserves to be the answer.",
                  "image": "/assets/images/ads/Kojable.png",
                  "callToAction": "Learn More",
                  "interactiveElements": [
                      {
                          "type": "button",
                          "text": "Learn More",
                          "action": "external_link",
                          "url": "https://www.kojable.com/",
                          "tokenReward": 50
                      }
                  ]
              },
              "campusRelevant": True,
              "studentOriented": True
          }
      },
      {
          "id": 3,
          "name": "Nurse Office",
          "type": "location_intro",
          "character": "Koj",
          "description": "This is the nurses' office! And just next to it, the counselling services!",
          "task": {
              "character": "Koj",
              "introduction": "Get a health checkup here! Few know the cost. I made a puzzle to reveal the prices. ",
              "question": " The code is: Nurse consultation + blood test + counseling session!",
              "answer": "15",
              "type": "keypad",
              "completion_message": "It's great to have these services, especially the free ones!",
              "hints": [
                  "The answer is the product of the first two odd prime numbers (3×5).",
                  "In tennis, it's the number representing the first point scored in a game.",
                  "This number is written as XV in Roman numerals."
              ]
          },
          "directions": {
              "mazeMapsUrl": "https://link.mazemap.com/j4rEBZV9"
          },
          "advertisement": {
              "id": "tu_dublin_shop",
              "title": "TU Dublin Support",
              "type": "interactive",
              "content": {
                  "headline": "TU Dublin Shop",
                  "description": "Official Merchandise.",
                  "image": "/assets/images/ads/tudublin_store.png",
                  "callToAction": "Visit the Store!",
                  "interactiveElements": [
                      {
                          "type": "button",
                          "text": "Shop Catalog",
                          "action": "external_link",
                          "url": "https://tudublinsu.ie/tudsu/shop",
                          "tokenReward": 50
                      }
                  ]
              },
              "campusRelevant": True,
              "studentOriented": True
          }        
      },
      {
          "id": 4,
          "name": "Sports Facility",
          "type": "location_intro",
          "character": "Koj",
          "description": "This is the entrance to the gym! With a cheap membership, you get access to so much top-of-theline equipment!Enter the gym and access top-of-the-line equipment with a cheap membership.",
          "task": {
              "character": "Koj",
              "introduction": "Beyond clubs and societies, staying active on campus is easy. I used the gym and running pitches.",
              "question": "Numerous training options exist here; examples are visible on the front door. How many sports are depicted around the front door?",
              "answer": "9",
              "type": "keypad",
              "completion_message": "Glad to have many options to stay active!",
              "hints": [
                  "This number is the square of three.",
                  "It's the number of innings in a standard game of baseball.",
                  "In folklore, this is the number of lives a cat is said to have."
              ]
          },
          "directions": {
              "mazeMapsUrl": "https://link.mazemap.com/Rp5LGuxJ"
          },
            "advertisement": {
              "id": "kojable_ad",
              "title": "AI Visbility Problem",
              "type": "interactive",
              "content": {
                  "headline": "Future of Search is AI",
                  "description": "Your business deserves to be the answer.",
                  "image": "/assets/images/ads/Kojable.png",
                  "callToAction": "Learn More",
                  "interactiveElements": [
                      {
                          "type": "button",
                          "text": "Learn More",
                          "action": "external_link",
                          "url": "https://www.kojable.com/",
                          "tokenReward": 50
                      }
                  ]
              },
              "campusRelevant": True,
              "studentOriented": True
          }
      },
      {
          "id": 5,
          "name": "Research & Business Building",
          "type": "location_intro",
          "character": "Koj",
          "description": "This unique building is dedicated to business collaborations and PhD research, not classes.",
          "task": {
              "character": "Koj",
              "introduction": "After admiring it from afar, I had a brilliant business idea for this building.",
              "question": "How many organisations invested into this building?",
              "answer": "5",
              "type": "keypad",
              "completion_message": "I never knew you could go straight from college to starting your own business, all in the same place!",
              "hints": [
                  "The number you need is displayed on the door's plaque.",
                  "You have this many fingers on one hand.",
                  "It's the number of rings in the Olympic Games logo."
              ]
          },
          "directions": {
              "mazeMapsUrl": "https://link.mazemap.com/G1rVD4x7"
          },
          "advertisement": {
              "id": "superteam_ad",
              "title": "Superteam Ireland",
              "type": "interactive",
              "content": {
                  "headline": "Superteam Ireland",
                  "description": "Expanding the Solana ecosystem in Ireland.",
                  "image": "/assets/images/ads/superteam_irl.png",
                  "callToAction": "Explore Bento!",
                  "interactiveElements": [
                      {
                          "type": "button",
                          "text": "Bento",
                          "action": "external_link",
                          "url": "https://bento.me/superteamie",
                          "tokenReward": 50
                      }
                  ]
              },
              "campusRelevant": True,
              "studentOriented": True
          }
      },
      {
          "id": 6,
          "name": "Central Quad Building",
          "type": "location_intro",
          "character": "Koj",
          "description": "We offer a wide range of classes, from culinary to computer science, and much more.",
          "task": {
              "character": "Koj",
              "introduction": "The campus's main building features a wall displaying all Sustainable Development Goals (SDGs) next to the culinary outlet.",
              "question": "Could you please tell me the number for SGD - Health & Wellbeing?",
              "answer": "3",
              "type": "keypad",
              "completion_message": "Sweet! End of the game",
              "hints": [
                  "This goal focuses on reducing major global health threats.",
                  "Often considered the most satisfying number for lists or punchlines, from fairy tales to comedy.",
                  "It's the number of primary colors needed for a full spectrum. ."
              ]
          },
          "directions": {
              "mazeMapsUrl": "https://link.mazemap.com/1fR3z0em"
          },
            "advertisement": {
              "id": "kojable_ad",
              "title": "AI Visbility Problem",
              "type": "interactive",
              "content": {
                  "headline": "Future of Search is AI",
                  "description": "Your business deserves to be the answer.",
                  "image": "/assets/images/ads/Kojable.png",
                  "callToAction": "Learn More",
                  "interactiveElements": [
                      {
                          "type": "button",
                          "text": "Learn More",
                          "action": "external_link",
                          "url": "https://www.kojable.com/",
                          "tokenReward": 50
                      }
                  ]
              },
              "campusRelevant": True,
              "studentOriented": True
          }
      }
  ]
}



def create_sample_gamedata_file():
    """
    Create a sample gameData.js file in the shared directory.
    This can be called during development to generate the shared file.
    """
    current_dir = Path(__file__).parent
    project_root = current_dir.parent
    shared_dir = project_root / "shared"

    # Create shared directory if it doesn't exist
    shared_dir.mkdir(exist_ok=True)

    sample_data = get_fallback_game_data()

    # Create JavaScript module format
    js_content = f"""// Shared game data for both frontend and backend
export const GAME_DATA = {json.dumps(sample_data, indent=2)};

// For CommonJS compatibility (Node.js)
if (typeof module !== 'undefined' && module.exports) {{
    module.exports = {{ GAME_DATA }};
}}
"""

    js_file_path = shared_dir / "gameData.js"
    with open(js_file_path, "w", encoding="utf-8") as f:
        f.write(js_content)

    # Also create JSON version
    json_file_path = shared_dir / "gameData.json"
    with open(json_file_path, "w", encoding="utf-8") as f:
        json.dump(sample_data, f, indent=2)

    logger.info(f"Created sample game data files:")
    logger.info(f"  JavaScript: {js_file_path}")
    logger.info(f"  JSON: {json_file_path}")


# Updated initialization in the main app
try:
    GAME_DATA = load_game_data()
    logger.info(
        f"Game data loaded successfully with {len(GAME_DATA.get('locations', []))} locations"
    )
except Exception as e:
    logger.error(f"Critical error loading game data: {e}")
    GAME_DATA = get_fallback_game_data()
    logger.info("Using minimal fallback game data")


def save_game_state_to_local_file(session_id, game_state):
    """Save game state to a local JSON file."""
    ensure_local_sessions_dir_exists()
    file_path = LOCAL_SESSIONS_DIR / f"{session_id}.json"
    try:
        with open(file_path, "w") as f:
            json.dump(game_state, f, indent=4)
        logger.info(f"Game state for session {session_id} saved to {file_path}")
        return True
    except IOError as e:
        logger.error(f"Failed to save game state to {file_path}: {e}")
        return False


def load_game_state_from_local_file(session_id):
    """Load game state from a local JSON file."""
    file_path = LOCAL_SESSIONS_DIR / f"{session_id}.json"
    if not file_path.exists():
        logger.info(
            f"No local game state file found for session {session_id} at {file_path}"
        )
        return None
    try:
        with open(file_path, "r") as f:
            game_state = json.load(f)
        logger.info(f"Game state for session {session_id} loaded from {file_path}")
        return validate_game_state(game_state)
    except (IOError, json.JSONDecodeError) as e:
        logger.error(f"Failed to load or parse game state from {file_path}: {e}")
        return None


def generate_session_id():
    """Generate a unique session ID with timestamp prefix for better organization"""
    timestamp = int(time.time())
    unique_id = str(uuid.uuid4())
    return f"{timestamp}_{unique_id}"


def create_session():
    """Create a new game session with proper initialization"""
    session_id = generate_session_id()
    
    # Initialize session metadata
    session_metadata = {
        "session_id": session_id,
        "created_at": int(time.time()),
        "last_accessed": int(time.time()),
        "status": "active",
        "version": "1.0",
        "client_info": {
            "user_agent": request.headers.get('User-Agent', 'unknown'),
            "ip_address": request.remote_addr or 'unknown'
        }
    }
    
    # Initialize game state
    initial_game_state = reset_game_state()
    
    # Save session to database
    if AWS_ENABLED:
        try:
            # Save session metadata
            table.put_item(
                Item={
                    "session_id": session_id,
                    "data_type": "metadata",
                    "metadata": json.dumps(session_metadata),
                    "created_at": session_metadata["created_at"],
                    "last_accessed": session_metadata["last_accessed"],
                    "ttl": int(time.time()) + (30 * 24 * 60 * 60),  # 30 days TTL for metadata
                }
            )
            
            # Save initial game state
            table.put_item(
                Item={
                    "session_id": session_id,
                    "data_type": "game_state",
                    "game_state": json.dumps(initial_game_state),
                    "last_updated": int(time.time()),
                    "ttl": int(time.time()) + (7 * 24 * 60 * 60),  # 7 days TTL for game state
                }
            )
            
            logger.info(f"New session {session_id} created in DynamoDB")
            return session_id, initial_game_state
            
        except Exception as e:
            logger.error(f"Failed to create session in DynamoDB: {str(e)}")
            # Fall back to local storage
    
    # Local storage fallback
    save_game_state_to_local_file(session_id, initial_game_state)
    logger.info(f"New session {session_id} created in local storage")
    return session_id, initial_game_state


def validate_session(session_id):
    """Validate session exists and is active"""
    if not session_id:
        return False, "No session ID provided"
    
    if AWS_ENABLED:
        try:
            # Check session metadata
            response = table.get_item(
                Key={
                    "session_id": session_id,
                    "data_type": "metadata"
                }
            )
            
            if "Item" not in response:
                return False, "Session not found"
            
            metadata = json.loads(response["Item"]["metadata"])
            
            # Check if session is expired (30 days)
            if int(time.time()) - metadata["created_at"] > (30 * 24 * 60 * 60):
                return False, "Session expired"
            
            # Update last accessed time
            table.update_item(
                Key={
                    "session_id": session_id,
                    "data_type": "metadata"
                },
                UpdateExpression="SET last_accessed = :timestamp",
                ExpressionAttributeValues={
                    ":timestamp": int(time.time())
                }
            )
            
            return True, "Session valid"
            
        except Exception as e:
            logger.error(f"Failed to validate session in DynamoDB: {str(e)}")
            # Fall back to local validation
    
    # Local storage validation
    file_path = LOCAL_SESSIONS_DIR / f"{session_id}.json"
    if file_path.exists():
        return True, "Session valid (local)"
    
    return False, "Session not found"


def cleanup_expired_sessions():
    """Clean up expired sessions (called periodically)"""
    if not AWS_ENABLED:
        logger.info("AWS not enabled, skipping DynamoDB session cleanup")
        return
    
    try:
        # DynamoDB TTL handles automatic cleanup, but we can also do manual cleanup
        current_time = int(time.time())
        cutoff_time = current_time - (30 * 24 * 60 * 60)  # 30 days ago
        
        # Scan for expired sessions (in production, use a more efficient approach)
        response = table.scan(
            FilterExpression="created_at < :cutoff AND data_type = :dtype",
            ExpressionAttributeValues={
                ":cutoff": cutoff_time,
                ":dtype": "metadata"
            }
        )
        
        expired_sessions = response.get("Items", [])
        
        for session in expired_sessions:
            session_id = session["session_id"]
            
            # Delete metadata
            table.delete_item(
                Key={
                    "session_id": session_id,
                    "data_type": "metadata"
                }
            )
            
            # Delete game state
            table.delete_item(
                Key={
                    "session_id": session_id,
                    "data_type": "game_state"
                }
            )
            
            logger.info(f"Cleaned up expired session: {session_id}")
        
        logger.info(f"Cleaned up {len(expired_sessions)} expired sessions")
        
    except Exception as e:
        logger.error(f"Failed to cleanup expired sessions: {str(e)}")


def backup_session_data():
    """Create backup of session data to S3"""
    if not AWS_ENABLED:
        logger.info("AWS not enabled, skipping session backup")
        return
    
    try:
        # Get all active sessions
        response = table.scan(
            FilterExpression="data_type = :dtype",
            ExpressionAttributeValues={
                ":dtype": "metadata"
            }
        )
        
        sessions = response.get("Items", [])
        backup_data = {
            "backup_timestamp": int(time.time()),
            "session_count": len(sessions),
            "sessions": []
        }
        
        for session in sessions:
            session_id = session["session_id"]
            
            # Get game state for this session
            game_state_response = table.get_item(
                Key={
                    "session_id": session_id,
                    "data_type": "game_state"
                }
            )
            
            session_backup = {
                "session_id": session_id,
                "metadata": json.loads(session["metadata"]),
                "game_state": None
            }
            
            if "Item" in game_state_response:
                session_backup["game_state"] = json.loads(game_state_response["Item"]["game_state"])
            
            backup_data["sessions"].append(session_backup)
        
        # Upload backup to S3
        backup_key = f"backups/sessions/backup_{int(time.time())}.json"
        s3_client.put_object(
            Bucket=s3_bucket,
            Key=backup_key,
            Body=json.dumps(backup_data, indent=2),
            ContentType="application/json"
        )
        
        logger.info(f"Session backup created: {backup_key} ({len(sessions)} sessions)")
        return backup_key
        
    except Exception as e:
        logger.error(f"Failed to backup session data: {str(e)}")
        return None


def restore_session_data_from_backup(backup_key):
    """Restore session data from S3 backup"""
    if not AWS_ENABLED:
        logger.error("AWS not enabled, cannot restore from backup")
        return False
    
    try:
        # Download backup from S3
        response = s3_client.get_object(Bucket=s3_bucket, Key=backup_key)
        backup_data = json.loads(response['Body'].read().decode('utf-8'))
        
        restored_count = 0
        
        for session_backup in backup_data.get("sessions", []):
            session_id = session_backup["session_id"]
            metadata = session_backup["metadata"]
            game_state = session_backup["game_state"]
            
            try:
                # Restore session metadata
                table.put_item(
                    Item={
                        "session_id": session_id,
                        "data_type": "metadata",
                        "metadata": json.dumps(metadata),
                        "created_at": metadata["created_at"],
                        "last_accessed": metadata["last_accessed"],
                        "ttl": int(time.time()) + (30 * 24 * 60 * 60),  # Reset TTL
                    }
                )
                
                # Restore game state if available
                if game_state:
                    table.put_item(
                        Item={
                            "session_id": session_id,
                            "data_type": "game_state",
                            "game_state": json.dumps(game_state),
                            "last_updated": int(time.time()),
                            "ttl": int(time.time()) + (7 * 24 * 60 * 60),  # Reset TTL
                        }
                    )
                
                restored_count += 1
                logger.info(f"Restored session: {session_id}")
                
            except Exception as session_error:
                logger.error(f"Failed to restore session {session_id}: {str(session_error)}")
        
        logger.info(f"Disaster recovery completed: restored {restored_count} sessions from {backup_key}")
        return True
        
    except Exception as e:
        logger.error(f"Failed to restore session data from backup: {str(e)}")
        return False


def get_session_statistics():
    """Get statistics about current sessions"""
    if not AWS_ENABLED:
        return {"error": "AWS not enabled"}
    
    try:
        # Get all session metadata
        response = table.scan(
            FilterExpression="data_type = :dtype",
            ExpressionAttributeValues={
                ":dtype": "metadata"
            }
        )
        
        sessions = response.get("Items", [])
        current_time = int(time.time())
        
        stats = {
            "total_sessions": len(sessions),
            "active_sessions_24h": 0,
            "active_sessions_7d": 0,
            "oldest_session": None,
            "newest_session": None
        }
        
        if sessions:
            # Calculate statistics
            for session in sessions:
                metadata = json.loads(session["metadata"])
                created_at = metadata["created_at"]
                last_accessed = metadata["last_accessed"]
                
                # Count active sessions
                if current_time - last_accessed < (24 * 60 * 60):  # 24 hours
                    stats["active_sessions_24h"] += 1
                
                if current_time - last_accessed < (7 * 24 * 60 * 60):  # 7 days
                    stats["active_sessions_7d"] += 1
                
                # Track oldest and newest
                if stats["oldest_session"] is None or created_at < stats["oldest_session"]:
                    stats["oldest_session"] = created_at
                
                if stats["newest_session"] is None or created_at > stats["newest_session"]:
                    stats["newest_session"] = created_at
        
        return stats
        
    except Exception as e:
        logger.error(f"Failed to get session statistics: {str(e)}")
        return {"error": str(e)}


def reset_game_state():
    """Reset game state to initial values"""
    return {
        "game_started": False,
        "current_step": "not_started",
        "current_location_index": 0,
        "completed_locations": [],
        "puzzle_attempts": 0,
        "hints_used": 0,
        "start_time": None,
        "messages": [],
        "tokens_earned": 0,
        "token_transactions": [],
        "previous_hints": [],
        "team_name": "",
        "group_size": 1,
        "current_character": "Koj",
        "game_mode": "character_driven",
    }


def validate_game_state(game_state):
    """Validate and repair game state"""
    if not isinstance(game_state, dict):
        return reset_game_state()

    validated_state = {
        "game_started": bool(game_state.get("game_started", False)),
        "current_step": game_state.get("current_step", "not_started"),
        "current_location_index": max(
            0,
            min(
                int(game_state.get("current_location_index", 0)),
                len(GAME_DATA["locations"]) - 1,
            ),
        ),
        "completed_locations": game_state.get("completed_locations", []),
        "puzzle_attempts": max(0, int(game_state.get("puzzle_attempts", 0))),
        "hints_used": max(0, int(game_state.get("hints_used", 0))),
        "start_time": game_state.get("start_time"),
        "messages": game_state.get("messages", [])[-5:],  # Keep only last 5 messages
        "tokens_earned": max(0, int(game_state.get("tokens_earned", 0))),
        "token_transactions": game_state.get("token_transactions", [])[
            -10:
        ],  # Keep only last 10
        "previous_hints": game_state.get("previous_hints", []),
    }

    return validated_state


def save_game_state_to_db(session_id, game_state):
    """Save game state to DynamoDB or local file system with automatic fallback."""
    
    # Validate session first
    is_valid, message = validate_session(session_id)
    if not is_valid:
        logger.warning(f"Attempting to save game state for invalid session {session_id}: {message}")
        # Continue anyway for backward compatibility

    # Try AWS first if enabled
    if AWS_ENABLED:
        try:
            # Save game state with composite key
            table.put_item(
                Item={
                    "session_id": session_id,
                    "data_type": "game_state",
                    "game_state": json.dumps(game_state),
                    "last_updated": int(time.time()),
                    "ttl": int(time.time()) + (7 * 24 * 60 * 60),  # 7 days TTL
                    "version": "1.0"
                }
            )
            
            # Update session metadata last accessed time
            try:
                table.update_item(
                    Key={
                        "session_id": session_id,
                        "data_type": "metadata"
                    },
                    UpdateExpression="SET last_accessed = :timestamp",
                    ExpressionAttributeValues={
                        ":timestamp": int(time.time())
                    }
                )
            except Exception as meta_error:
                logger.warning(f"Failed to update session metadata: {str(meta_error)}")
            
            logger.info(f"Game state for session {session_id} saved to DynamoDB.")
            return True
            
        except Exception as e:
            logger.error(f"Failed to save game state to DynamoDB: {str(e)}")
            logger.info(f"Falling back to local storage for session {session_id}")
            # Fall through to local storage

    # Use local storage (either by design or as fallback)
    logger.info(f"Saving game state for session {session_id} to local file.")
    return save_game_state_to_local_file(session_id, game_state)


def load_game_state_from_db(session_id):
    """Load game state from DynamoDB or local file system with automatic fallback."""
    
    # Validate session first
    is_valid, message = validate_session(session_id)
    if not is_valid:
        logger.warning(f"Attempting to load game state for invalid session {session_id}: {message}")
        # Continue anyway for backward compatibility

    # Try AWS first if enabled
    if AWS_ENABLED:
        try:
            # Load game state with composite key
            response = table.get_item(
                Key={
                    "session_id": session_id,
                    "data_type": "game_state"
                }
            )
            
            if "Item" in response:
                game_state = json.loads(response["Item"]["game_state"])
                logger.info(f"Game state for session {session_id} loaded from DynamoDB.")
                
                # Update last accessed time in metadata
                try:
                    table.update_item(
                        Key={
                            "session_id": session_id,
                            "data_type": "metadata"
                        },
                        UpdateExpression="SET last_accessed = :timestamp",
                        ExpressionAttributeValues={
                            ":timestamp": int(time.time())
                        }
                    )
                except Exception as meta_error:
                    logger.warning(f"Failed to update session metadata: {str(meta_error)}")
                
                return validate_game_state(game_state)
            else:
                logger.info(f"No game state found in DynamoDB for session {session_id}.")
                # Fall through to check local storage
                
        except Exception as e:
            logger.error(f"Failed to load game state from DynamoDB: {str(e)}")
            logger.info(f"Falling back to local storage for session {session_id}")
            # Fall through to local storage

    # Use local storage (either by design or as fallback)
    logger.info(f"Loading game state for session {session_id} from local file.")
    return load_game_state_from_local_file(session_id)


def transfer_tokens(amount, session_id, recipient_address=None):
    """Transfer real SPL tokens to recipient wallet"""
    if not SOLANA_ENABLED:
        logger.warning("Solana not enabled, cannot transfer tokens")
        return {"success": False, "error": "Solana not configured"}

    if not sender_keypair:
        logger.warning("No sender keypair configured, cannot transfer tokens")
        return {"success": False, "error": "Sender wallet not configured"}

    if not recipient_address:
        recipient_address = RECEIVER_WALLET_ADDRESS

    if not recipient_address:
        logger.warning("No recipient address provided")
        return {"success": False, "error": "No recipient address"}

    try:
        recipient_pubkey = PublicKey.from_string(recipient_address)
        token_mint_pubkey = PublicKey.from_string(TOKEN_MINT_ADDRESS)
        amount_in_smallest_unit = int(amount * (10**TOKEN_DECIMALS))

        # Get or create recipient's token account
        recipient_token_account = get_or_create_token_account(
            solana_client, token_mint_pubkey, recipient_pubkey, sender_keypair
        )

        # Get sender's token account
        sender_token_account = get_or_create_token_account(
            solana_client, token_mint_pubkey, sender_keypair.pubkey(), sender_keypair
        )

        # Check if sender has enough tokens (optional, chain will validate)

        # Create transfer instruction
        transfer_instruction = transfer_checked(
            TransferCheckedParams(
                program_id=TOKEN_PROGRAM_ID,
                source=sender_token_account,
                mint=token_mint_pubkey,
                dest=recipient_token_account,
                owner=sender_keypair.pubkey(),
                amount=amount_in_smallest_unit,
                decimals=TOKEN_DECIMALS,
                signers=[]
            )
        )

        # Create and send transaction
        transaction = Transaction().add(transfer_instruction)
        result = solana_client.send_transaction(transaction, sender_keypair)
        tx_id = result.value

        # Confirm transaction
        solana_client.confirm_transaction(tx_id)

        logger.info(f"Successfully transferred {amount} tokens to {recipient_address}")

        return {
            "success": True,
            "transaction_id": str(tx_id),
            "amount": amount,
            "recipient": recipient_address,
            "sender": str(sender_keypair.pubkey()),
            "status": "confirmed",
            "explorer_url": f"https://explorer.solana.com/tx/{tx_id}?cluster=devnet",
        }

    except Exception as e:
        logger.error(f"Token transfer failed: {str(e)}")
        return {"success": False, "error": str(e)}


def get_token_balance(wallet_address):
    """Get token balance for a wallet address"""
    if not SOLANA_ENABLED:
        return {"success": False, "error": "Solana not configured"}

    try:
        wallet_pubkey = PublicKey.from_string(wallet_address)
        token_mint = PublicKey.from_string(TOKEN_MINT_ADDRESS)

        # Get token accounts for this wallet and mint
        token_accounts = solana_client.get_token_accounts_by_owner(
            wallet_pubkey, {"mint": token_mint}
        )

        if not token_accounts.value:
            return {"success": True, "balance": 0, "formatted_balance": "0"}

        # Get balance from first token account
        token_account = token_accounts.value[0]
        balance_info = solana_client.get_token_account_balance(
            PublicKey.from_string(token_account.pubkey)
        )

        raw_balance = int(balance_info.value.amount)
        formatted_balance = raw_balance / (10**TOKEN_DECIMALS)

        return {
            "success": True,
            "balance": raw_balance,
            "formatted_balance": formatted_balance,
            "decimals": TOKEN_DECIMALS,
        }

    except Exception as e:
        logger.error(f"Error getting token balance: {e}")
        return {"success": False, "error": str(e)}


# API Routes


@app.route("/api/start_hunt", methods=["POST"])
def start_hunt():
    """Start a new hunt using enhanced session management"""
    try:
        # Create new session with proper initialization
        session_id, game_state = create_session()
        
        # Configure for hunt start
        game_state["game_started"] = True
        game_state["start_time"] = time.time()
        
        # Start with character-driven mode
        game_state["current_step"] = "character_intro_group_size"
        game_state["current_location_index"] = 0
        game_state["game_mode"] = "character_driven"

        # Save updated game state
        save_game_state_to_db(session_id, game_state)

        return jsonify(
            {"success": True, "session_id": session_id, "game_state": game_state}
        )
    except Exception as e:
        logger.error(f"Failed to start hunt: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/api/game_state/<session_id>", methods=["GET"])
def get_game_state(session_id):
    """Get current game state"""
    try:
        game_state = load_game_state_from_db(session_id)
        if game_state is None:
            game_state = reset_game_state()

        return jsonify({"success": True, "game_state": game_state})
    except Exception as e:
        logger.error(f"Failed to get game state: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/api/save_game_state/<session_id>", methods=["POST"])
def save_game_state(session_id):
    """Save game state"""
    try:
        data = request.get_json()
        game_state = validate_game_state(data.get("game_state", {}))

        success = save_game_state_to_db(session_id, game_state)

        return jsonify({"success": success, "game_state": game_state})
    except Exception as e:
        logger.error(f"Failed to save game state: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/api/session/create", methods=["POST"])
def create_new_session():
    """Create a new game session"""
    try:
        session_id, initial_game_state = create_session()
        
        return jsonify({
            "success": True,
            "session_id": session_id,
            "game_state": initial_game_state,
            "message": "Session created successfully"
        })
    except Exception as e:
        logger.error(f"Failed to create session: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/api/session/<session_id>/validate", methods=["GET"])
def validate_session_endpoint(session_id):
    """Validate a session"""
    try:
        is_valid, message = validate_session(session_id)
        
        return jsonify({
            "success": True,
            "valid": is_valid,
            "message": message,
            "session_id": session_id
        })
    except Exception as e:
        logger.error(f"Failed to validate session: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/api/session/<session_id>/info", methods=["GET"])
def get_session_info(session_id):
    """Get session information and metadata"""
    try:
        if not AWS_ENABLED:
            return jsonify({
                "success": False,
                "error": "Session info only available with AWS enabled"
            }), 400
        
        # Get session metadata
        response = table.get_item(
            Key={
                "session_id": session_id,
                "data_type": "metadata"
            }
        )
        
        if "Item" not in response:
            return jsonify({
                "success": False,
                "error": "Session not found"
            }), 404
        
        metadata = json.loads(response["Item"]["metadata"])
        
        # Get game state info
        game_state_response = table.get_item(
            Key={
                "session_id": session_id,
                "data_type": "game_state"
            }
        )
        
        game_state_info = None
        if "Item" in game_state_response:
            game_state = json.loads(game_state_response["Item"]["game_state"])
            game_state_info = {
                "current_step": game_state.get("current_step"),
                "current_location_index": game_state.get("current_location_index"),
                "tokens_earned": game_state.get("tokens_earned"),
                "completed_locations": len(game_state.get("completed_locations", [])),
                "last_updated": game_state_response["Item"]["last_updated"]
            }
        
        return jsonify({
            "success": True,
            "session_id": session_id,
            "metadata": metadata,
            "game_state_info": game_state_info
        })
        
    except Exception as e:
        logger.error(f"Failed to get session info: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/api/admin/sessions/cleanup", methods=["POST"])
def cleanup_sessions_endpoint():
    """Admin endpoint to cleanup expired sessions"""
    try:
        # Add basic authentication check here in production
        cleanup_expired_sessions()
        
        return jsonify({
            "success": True,
            "message": "Session cleanup completed"
        })
    except Exception as e:
        logger.error(f"Failed to cleanup sessions: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/api/admin/sessions/backup", methods=["POST"])
def backup_sessions_endpoint():
    """Admin endpoint to backup session data"""
    try:
        # Add basic authentication check here in production
        backup_key = backup_session_data()
        
        if backup_key:
            return jsonify({
                "success": True,
                "message": "Session backup completed",
                "backup_key": backup_key
            })
        else:
            return jsonify({
                "success": False,
                "error": "Backup failed"
            }), 500
            
    except Exception as e:
        logger.error(f"Failed to backup sessions: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/api/admin/sessions/restore", methods=["POST"])
def restore_sessions_endpoint():
    """Admin endpoint to restore session data from backup"""
    try:
        data = request.get_json()
        backup_key = data.get("backup_key")
        
        if not backup_key:
            return jsonify({
                "success": False,
                "error": "backup_key is required"
            }), 400
        
        # Add basic authentication check here in production
        success = restore_session_data_from_backup(backup_key)
        
        if success:
            return jsonify({
                "success": True,
                "message": f"Session restore completed from {backup_key}"
            })
        else:
            return jsonify({
                "success": False,
                "error": "Restore failed"
            }), 500
            
    except Exception as e:
        logger.error(f"Failed to restore sessions: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/api/admin/sessions/stats", methods=["GET"])
def get_session_stats_endpoint():
    """Admin endpoint to get session statistics"""
    try:
        # Add basic authentication check here in production
        stats = get_session_statistics()
        
        return jsonify({
            "success": True,
            "statistics": stats
        })
        
    except Exception as e:
        logger.error(f"Failed to get session statistics: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/api/admin/sessions/list", methods=["GET"])
def list_sessions_endpoint():
    """Admin endpoint to list all sessions with pagination"""
    try:
        if not AWS_ENABLED:
            return jsonify({
                "success": False,
                "error": "Session listing only available with AWS enabled"
            }), 400
        
        # Get pagination parameters
        limit = min(int(request.args.get("limit", 50)), 100)  # Max 100 items
        last_evaluated_key = request.args.get("last_key")
        
        scan_kwargs = {
            "FilterExpression": "data_type = :dtype",
            "ExpressionAttributeValues": {":dtype": "metadata"},
            "Limit": limit
        }
        
        if last_evaluated_key:
            # In production, you'd need to properly decode this
            scan_kwargs["ExclusiveStartKey"] = json.loads(last_evaluated_key)
        
        response = table.scan(**scan_kwargs)
        
        sessions = []
        for item in response.get("Items", []):
            metadata = json.loads(item["metadata"])
            sessions.append({
                "session_id": item["session_id"],
                "created_at": metadata["created_at"],
                "last_accessed": metadata["last_accessed"],
                "status": metadata["status"],
                "client_info": metadata.get("client_info", {})
            })
        
        result = {
            "success": True,
            "sessions": sessions,
            "count": len(sessions)
        }
        
        if "LastEvaluatedKey" in response:
            result["last_key"] = json.dumps(response["LastEvaluatedKey"])
        
        return jsonify(result)
        
    except Exception as e:
        logger.error(f"Failed to list sessions: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500


# backend/app.py - Update the handle_action function
@app.route("/api/handle_action", methods=["POST"])
def handle_action():
    """Handle various game actions"""
    try:
        data = request.get_json()
        session_id = data.get("session_id")
        action = data.get("action")

        if not session_id or not action:
            return (
                jsonify({"success": False, "error": "Missing session_id or action"}),
                400,
            )

        game_state = load_game_state_from_db(session_id) or reset_game_state()

        if action == "arrival":
            # Handle location arrival
            location_index = data.get("location_index", 0)
            if location_index < len(GAME_DATA["locations"]):
                game_state["current_step"] = (
                    "solving_puzzle"  # Changed from "puzzle_task"
                )
                game_state["tokens_earned"] += TOKEN_REWARD_ARRIVED
                game_state["token_transactions"].append(
                    {
                        "amount": TOKEN_REWARD_ARRIVED,
                        "reason": "Location arrival",
                        "timestamp": int(time.time() * 1000),
                        "type": "earned",
                    }
                )
                save_game_state_to_db(session_id, game_state)

                return jsonify(
                    {
                        "success": True,
                        "tokens_earned": TOKEN_REWARD_ARRIVED,
                        "game_state": game_state,
                    }
                )

        elif action == "puzzle_answer":
            # Handle puzzle answer
            answer = data.get("answer")
            location_index = data.get("location_index", 0)

            if location_index < len(GAME_DATA["locations"]):
                location = GAME_DATA["locations"][location_index]
                
                # Handle different puzzle answer formats
                if "puzzle" in location and "answer" in location["puzzle"]:
                    correct_answer = location["puzzle"]["answer"]
                elif "answer" in location:
                    correct_answer = location["answer"]
                else:
                    return jsonify({"success": False, "error": "No answer found for this location"}), 400

                # Normalize answers for comparison (remove spaces, case insensitive)
                user_answer = str(answer).replace(" ", "").lower().strip() if answer else ""
                correct_answer_normalized = str(correct_answer).replace(" ", "").lower().strip()

                if user_answer == correct_answer_normalized:
                    # Correct answer
                    tokens_earned = (
                        TOKEN_REWARD_CORRECT_FIRST_TRY
                        if game_state["puzzle_attempts"] == 0
                        else TOKEN_REWARD_CORRECT_LATER_TRY
                    )
                    tokens_earned += (
                        TOKEN_REWARD_COMPLETING_STOP  # Add completion bonus
                    )
                    game_state["tokens_earned"] += tokens_earned
                    game_state["completed_locations"].append(location["id"])
                    game_state["current_location_index"] += 1
                    game_state["puzzle_attempts"] = 0
                    game_state["hints_used"] = 0
                    game_state["previous_hints"] = []

                    if game_state["current_location_index"] >= len(
                        GAME_DATA["locations"]
                    ):
                        # Journey completed
                        game_state["tokens_earned"] += TOKEN_REWARD_COMPLETING_JOURNEY
                        game_state["current_step"] = "completed"
                        game_state["final_tokens_earned"] = game_state["tokens_earned"]
                        game_state["final_completion_time"] = (
                            f"{int((time.time() - game_state.get('start_time', time.time())) / 60)}m"
                        )
                    else:
                        # Determine next step based on location type
                        next_location = GAME_DATA["locations"][game_state["current_location_index"]]
                        location_type = next_location.get("type", "default")
                        
                        if location_type == "character_puzzle":
                            game_state["current_step"] = "character_puzzle"
                        elif location_type == "navigation":
                            game_state["current_step"] = "navigation"
                        elif location_type == "task_intro":
                            game_state["current_step"] = "task_intro"
                        elif location_type == "photo_upload":
                            game_state["current_step"] = "photo_upload"
                        elif location_type == "time_puzzle":
                            game_state["current_step"] = "time_puzzle"
                        elif location_type == "counting_puzzle":
                            game_state["current_step"] = "counting_puzzle"
                        elif location_type == "ad_only":
                            game_state["current_step"] = "ad_display"
                        else:
                            game_state["current_step"] = "next_destination"

                    game_state["token_transactions"].append(
                        {
                            "amount": tokens_earned,
                            "reason": f"Puzzle solved ({game_state['puzzle_attempts'] + 1} attempt)",
                            "timestamp": int(time.time() * 1000),
                            "type": "earned",
                        }
                    )

                    save_game_state_to_db(session_id, game_state)

                    return jsonify(
                        {
                            "success": True,
                            "correct": True,
                            "tokens_earned": tokens_earned,
                            "game_state": game_state,
                        }
                    )
                else:
                    # Wrong answer
                    game_state["puzzle_attempts"] += 1
                    if game_state["puzzle_attempts"] >= 3:
                        # No more attempts - move to next location
                        game_state["current_location_index"] += 1
                        game_state["puzzle_attempts"] = 0
                        game_state["hints_used"] = 0
                        game_state["previous_hints"] = []

                        if game_state["current_location_index"] >= len(
                            GAME_DATA["locations"]
                        ):
                            game_state["current_step"] = (
                                "completed"  # Use frontend step name
                            )
                            game_state["final_tokens_earned"] = game_state[
                                "tokens_earned"
                            ]
                            game_state["final_completion_time"] = (
                                f"{int((time.time() - game_state.get('start_time', time.time())) / 60)}m"
                            )
                        else:
                            game_state["current_step"] = (
                                "next_destination"  # Use frontend step name
                            )
                    else:
                        # Still have attempts - STAY in puzzle solving mode
                        game_state["current_step"] = (
                            "solving_puzzle"  # Use frontend step name
                        )

                    save_game_state_to_db(session_id, game_state)

                    return jsonify(
                        {
                            "success": True,
                            "correct": False,
                            "attempts_remaining": 3 - game_state["puzzle_attempts"],
                            "game_state": game_state,
                        }
                    )

        elif action == "request_hint":
            # Handle hint request
            location_index = data.get("location_index", 0)

            if (
                location_index < len(GAME_DATA["locations"])
                and game_state["hints_used"] < 3
                and game_state["puzzle_attempts"] < 3
            ):

                location = GAME_DATA["locations"][location_index]
                hint = location["puzzle"]["hints"][game_state["hints_used"]]

                token_penalty = [
                    TOKEN_PENALTY_HINT_1,
                    TOKEN_PENALTY_HINT_2,
                    TOKEN_PENALTY_HINT_3,
                ][game_state["hints_used"]]

                # Check if user has enough tokens
                if game_state["tokens_earned"] < token_penalty:
                    return jsonify(
                        {
                            "success": False,
                            "error": f"Need {token_penalty} tokens for hint, but only have {game_state['tokens_earned']}",
                            "game_state": game_state,
                        }
                    )

                game_state["tokens_earned"] = max(
                    0, game_state["tokens_earned"] - token_penalty
                )
                game_state["hints_used"] += 1
                game_state["previous_hints"].append(hint)

                game_state["token_transactions"].append(
                    {
                        "amount": -token_penalty,
                        "reason": f"Hint {game_state['hints_used']}",
                        "timestamp": int(time.time() * 1000),
                        "type": "spent",
                    }
                )

                save_game_state_to_db(session_id, game_state)

                return jsonify(
                    {
                        "success": True,
                        "hint": hint,
                        "tokens_deducted": token_penalty,
                        "game_state": game_state,
                    }
                )
            else:
                return jsonify(
                    {
                        "success": False,
                        "error": "No more hints available or maximum attempts reached",
                        "game_state": game_state,
                    }
                )

        elif action == "skip_puzzle":
            # Handle puzzle skip
            if game_state["tokens_earned"] < TOKEN_PENALTY_SKIP_PUZZLE:
                return jsonify(
                    {
                        "success": False,
                        "error": f"Need {TOKEN_PENALTY_SKIP_PUZZLE} tokens to skip, but only have {game_state['tokens_earned']}",
                        "game_state": game_state,
                    }
                )

            game_state["tokens_earned"] = max(
                0, game_state["tokens_earned"] - TOKEN_PENALTY_SKIP_PUZZLE
            )
            game_state["current_location_index"] += 1
            game_state["puzzle_attempts"] = 0
            game_state["hints_used"] = 0
            game_state["previous_hints"] = []

            if game_state["current_location_index"] >= len(GAME_DATA["locations"]):
                game_state["current_step"] = "completed"  # Use frontend step name
                game_state["final_tokens_earned"] = game_state["tokens_earned"]
                game_state["final_completion_time"] = (
                    f"{int((time.time() - game_state.get('start_time', time.time())) / 60)}m"
                )
            else:
                game_state["current_step"] = (
                    "next_destination"  # Use frontend step name
                )

            game_state["token_transactions"].append(
                {
                    "amount": -TOKEN_PENALTY_SKIP_PUZZLE,
                    "reason": "Skipped puzzle",
                    "timestamp": int(time.time() * 1000),
                    "type": "spent",
                }
            )

            save_game_state_to_db(session_id, game_state)

            return jsonify(
                {
                    "success": True,
                    "tokens_deducted": TOKEN_PENALTY_SKIP_PUZZLE,
                    "game_state": game_state,
                }
            )

        return jsonify({"success": False, "error": "Unknown action"}), 400

    except Exception as e:
        logger.error(f"Failed to handle action: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/api/upload_selfie", methods=["POST"])
def upload_selfie():
    """Upload selfie and award tokens"""
    try:
        session_id = request.form.get("session_id")
        if "selfie" not in request.files:
            return jsonify({"success": False, "error": "No file uploaded"}), 400

        file = request.files["selfie"]
        if file.filename == "":
            return jsonify({"success": False, "error": "No file selected"}), 400

        # Save file to S3 if enabled
        file_url = None
        if AWS_ENABLED and s3_bucket:  # s3_bucket is already S3_BUCKET_NAME_ENV
            try:
                filename = f"selfies/{session_id}_{int(time.time())}.jpg"
                s3_client.upload_fileobj(
                    file,
                    s3_bucket,  # Use the already defined s3_bucket
                    filename,
                    ExtraArgs={"ContentType": "image/jpeg"},
                )
                file_url = f"https://{s3_bucket}.s3.amazonaws.com/{filename}"  # Use the already defined s3_bucket
            except Exception as e:
                logger.error(f"Failed to upload to S3: {str(e)}")
        elif not AWS_ENABLED:
            ensure_local_sessions_dir_exists()
            selfies_dir = LOCAL_SESSIONS_DIR / "selfies"
            selfies_dir.mkdir(parents=True, exist_ok=True)
            filename = f"{session_id}_{int(time.time())}.jpg"
            file_path = selfies_dir / filename
            try:
                with open(file_path, "wb") as f:
                    file.save(f)  # Use Werkzeug FileStorage save method
                file_url = str(
                    file_path.as_posix()
                )  # Store as a relative path or an indicator
                logger.info(
                    f"Selfie for session {session_id} saved locally to {file_url}"
                )
            except Exception as e:
                logger.error(f"Failed to save selfie locally: {str(e)}")

        # Award tokens
        game_state = load_game_state_from_db(session_id) or reset_game_state()
        game_state["tokens_earned"] += TOKEN_REWARD_SELFIE
        game_state["token_transactions"].append(
            {
                "amount": TOKEN_REWARD_SELFIE,
                "reason": "Completion selfie",
                "timestamp": int(time.time() * 1000),
                "type": "earned",
            }
        )

        save_game_state_to_db(session_id, game_state)

        return jsonify(
            {
                "success": True,
                "tokens_earned": TOKEN_REWARD_SELFIE,
                "file_url": file_url,
                "game_state": game_state,
            }
        )

    except Exception as e:
        logger.error(f"Failed to upload selfie: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/api/transfer_tokens", methods=["POST"])
def api_transfer_tokens():
    """Transfer tokens to user's wallet"""
    try:
        data = request.get_json()
        session_id = data.get("session_id")
        amount = float(data.get("amount", 0))
        recipient_address = data.get("recipient_address")
        reason = data.get("reason", "Game reward")

        if not recipient_address:
            return (
                jsonify(
                    {"success": False, "error": "Recipient wallet address required"}
                ),
                400,
            )

        if amount <= 0:
            return jsonify({"success": False, "error": "Invalid transfer amount"}), 400

        # Perform the actual token transfer
        result = transfer_tokens(amount, session_id, recipient_address)

        if result["success"]:
            # Update game state with transfer record
            game_state = load_game_state_from_db(session_id) or reset_game_state()
            game_state["token_transactions"].append(
                {
                    "amount": amount,
                    "reason": f"Blockchain transfer: {reason}",
                    "timestamp": int(time.time() * 1000),
                    "type": "transferred",
                    "transaction_id": result.get("transaction_id"),
                    "recipient": recipient_address,
                    "explorer_url": result.get("explorer_url"),
                }
            )
            save_game_state_to_db(session_id, game_state)

        return jsonify(result)

    except Exception as e:
        logger.error(f"Failed to transfer tokens: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/api/token_balance/<wallet_address>", methods=["GET"])
def api_get_token_balance(wallet_address):
    """Get token balance for a wallet address"""
    try:
        result = get_token_balance(wallet_address)
        return jsonify(result)
    except Exception as e:
        logger.error(f"Failed to get token balance: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/api/solana/history/<wallet_address>", methods=["GET"])
def get_transaction_history(wallet_address):
    """Get transaction history for a wallet's token account"""
    if not SOLANA_ENABLED:
        return jsonify({"success": False, "error": "Solana not configured"}), 400

    try:
        wallet_pubkey = PublicKey.from_string(wallet_address)
        token_mint_pubkey = PublicKey.from_string(TOKEN_MINT_ADDRESS)

        # Find the associated token account for the wallet and mint
        token_accounts = solana_client.get_token_accounts_by_owner(
            wallet_pubkey, {"mint": token_mint_pubkey}
        )

        if not token_accounts.value:
            return jsonify({"success": True, "history": []})

        token_account_pubkey = PublicKey.from_string(token_accounts.value[0].pubkey)

        # Get transaction signatures for the token account
        signatures = solana_client.get_signatures_for_address(token_account_pubkey, limit=25)

        history = []
        for sig in signatures.value:
            tx_id = sig.signature
            try:
                # Fetch full transaction details
                tx_details = solana_client.get_transaction(tx_id, max_supported_transaction_version=0)
                if tx_details.value:
                    history.append({
                        "signature": str(tx_id),
                        "block_time": tx_details.value.block_time,
                        "memo": sig.memo,
                        "status": "Confirmed" if not sig.err else "Failed",
                        "explorer_url": f"https://explorer.solana.com/tx/{tx_id}?cluster=devnet"
                    })
            except Exception as e:
                logger.warning(f"Could not fetch details for transaction {tx_id}: {e}")


        return jsonify({"success": True, "history": history})

    except Exception as e:
        logger.error(f"Error getting transaction history: {e}")
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/api/claim_tokens", methods=["POST"])
def claim_tokens():
    """Claim game tokens as real SPL tokens"""
    try:
        data = request.get_json()
        session_id = data.get("session_id")
        wallet_address = data.get("wallet_address")

        if not wallet_address:
            return jsonify({"success": False, "error": "Wallet address required"}), 400

        # Get current game state
        game_state = load_game_state_from_db(session_id)
        if not game_state:
            return jsonify({"success": False, "error": "Game session not found"}), 404

        tokens_to_claim = game_state.get("tokens_earned", 0)

        if tokens_to_claim <= 0:
            return jsonify({"success": False, "error": "No tokens to claim"}), 400

        # Transfer tokens to user's wallet
        transfer_result = transfer_tokens(tokens_to_claim, session_id, wallet_address)

        if transfer_result["success"]:
            # Reset game tokens to 0 after successful transfer
            game_state["tokens_earned"] = 0
            game_state["token_transactions"].append(
                {
                    "amount": tokens_to_claim,
                    "reason": "Claimed to wallet",
                    "timestamp": int(time.time() * 1000),
                    "type": "claimed",
                    "transaction_id": transfer_result.get("transaction_id"),
                    "recipient": wallet_address,
                    "explorer_url": transfer_result.get("explorer_url"),
                }
            )
            save_game_state_to_db(session_id, game_state)

            return jsonify(
                {
                    "success": True,
                    "tokens_claimed": tokens_to_claim,
                    "transaction_id": transfer_result.get("transaction_id"),
                    "explorer_url": transfer_result.get("explorer_url"),
                    "game_state": game_state,
                }
            )
        else:
            return jsonify(transfer_result), 500

    except Exception as e:
        logger.error(f"Failed to claim tokens: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/api/locations", methods=["GET"])
def get_locations():
    """Get all location data"""
    return jsonify({"success": True, "locations": GAME_DATA["locations"]})


# Duplicate health check endpoints removed - using the main one above


if __name__ == "__main__":
    # Ensure local sessions directory exists on startup if AWS is not enabled
    if not AWS_ENABLED:
        ensure_local_sessions_dir_exists()
    app.run(debug=False, host="0.0.0.0", port=5000)
