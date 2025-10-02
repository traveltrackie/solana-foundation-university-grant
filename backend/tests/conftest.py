"""Test configuration and fixtures."""
import pytest
import os
import tempfile
from unittest.mock import Mock, patch
from app import app as flask_app


@pytest.fixture
def app():
    """Create and configure a test Flask app."""
    flask_app.config.update({
        "TESTING": True,
        "WTF_CSRF_ENABLED": False,
        "SECRET_KEY": "test-secret-key"
    })
    
    with flask_app.app_context():
        yield flask_app


@pytest.fixture
def client(app):
    """Create a test client for the Flask app."""
    return app.test_client()


@pytest.fixture
def runner(app):
    """Create a test runner for the Flask app's Click commands."""
    return app.test_cli_runner()


@pytest.fixture
def mock_aws_service():
    """Mock AWS service for testing."""
    with patch('aws_asset_service.boto3') as mock_boto3:
        mock_s3 = Mock()
        mock_dynamodb = Mock()
        mock_boto3.client.side_effect = lambda service: {
            's3': mock_s3,
            'dynamodb': mock_dynamodb
        }.get(service)
        yield {
            's3': mock_s3,
            'dynamodb': mock_dynamodb
        }


@pytest.fixture
def sample_game_data():
    """Sample game data for testing."""
    return {
        "locations": [
            {
                "id": "location1",
                "name": "Test Location",
                "description": "A test location",
                "coordinates": {"lat": 53.3498, "lng": -6.2603},
                "tasks": [
                    {
                        "id": "task1",
                        "question": "Test question?",
                        "answer": "test answer",
                        "points": 10
                    }
                ]
            }
        ],
        "characters": [
            {
                "id": "koj",
                "name": "Koj",
                "description": "The treasure hunt guide"
            }
        ]
    }


@pytest.fixture
def temp_session_dir():
    """Create a temporary directory for session files."""
    with tempfile.TemporaryDirectory() as temp_dir:
        yield temp_dir