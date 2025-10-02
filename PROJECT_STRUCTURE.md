# Project Structure

This document explains the purpose of each folder in the project and what's required vs. optional.

## 🎯 Required Folders (Core Application)

These folders are **essential** for the application to run:

### `frontend/`
**Purpose**: React-based user interface  
**Required**: ✅ Yes  
**Contains**: 
- React components
- Styles and assets
- Client-side game logic
- Service workers for offline functionality

### `backend/`
**Purpose**: Flask API server  
**Required**: ✅ Yes  
**Contains**:
- Flask application
- API endpoints
- AWS/local storage integration
- Session management

### `shared/`
**Purpose**: Shared game data and assets  
**Required**: ✅ Yes  
**Contains**:
- `gameData.json` - Game locations, puzzles, and content
- Shared configuration files

### `docs/`
**Purpose**: Project documentation  
**Required**: ✅ Yes (for users)  
**Contains**:
- Setup guides
- API documentation
- Troubleshooting guides
- FAQ

## 📦 Optional Folders (Deployment & Development)

These folders are **optional** - useful for specific use cases but not required to run the app:

### `infrastructure/`
**Purpose**: AWS deployment automation  
**Required**: ❌ No (only if deploying to AWS)  
**Contains**:
- CloudFormation templates
- Terraform configurations
- Deployment scripts
- AWS utility scripts

**When you need it**:
- Deploying to AWS cloud
- Setting up production infrastructure
- Automating cloud deployments

**When you don't need it**:
- Running locally with Docker
- Using local file storage
- Deploying to other platforms

### `templates/`
**Purpose**: Configuration templates and examples  
**Required**: ❌ No (helpful for customization)  
**Contains**:
- Environment file templates
- Docker configuration examples
- Customization templates (branding, colors)
- Setup wizard scripts

**When you need it**:
- Customizing for your institution
- Setting up different environments
- Learning configuration options

**When you don't need it**:
- Using default configuration
- Already have your setup working

### `tests/`
**Purpose**: End-to-end testing suite  
**Required**: ❌ No (recommended for contributors)  
**Contains**:
- Playwright E2E tests
- Test configurations
- Test utilities

**When you need it**:
- Contributing code changes
- Verifying functionality
- Running CI/CD pipelines

**When you don't need it**:
- Just running the application
- Not modifying code

## 🚀 Minimal Setup (Just Run the App)

To run the application, you only need:

```
campus-treasure-hunt/
├── frontend/          # React app
├── backend/           # Flask API
├── shared/            # Game data
├── docs/              # Documentation
├── .env.example       # Environment template
├── docker-compose.yml # Docker setup
├── package.json       # Dependencies
└── README.md          # Getting started
```

**Quick start**:
```bash
# Copy environment file
cp .env.example .env

# Install dependencies
npm run install:all

# Start the app
npm run start:dev
```

## 🏢 Production Deployment

For production deployment, you'll also use:

```
campus-treasure-hunt/
├── [Core folders above]
├── infrastructure/    # AWS deployment
├── docker-compose.prod.yml
└── nginx.conf
```

## 🎨 Customization

For customizing the app for your institution:

```
campus-treasure-hunt/
├── [Core folders above]
├── templates/         # Customization examples
│   ├── customization/ # Branding templates
│   └── environments/  # Environment configs
└── shared/gameData.json  # Edit your content here
```

## 🧪 Development & Testing

For contributing or testing:

```
campus-treasure-hunt/
├── [All folders]
├── tests/             # E2E tests
├── .eslintrc.js       # Code quality
└── .prettierrc        # Code formatting
```

## 📊 Folder Size & Complexity

| Folder | Size | Complexity | Required |
|--------|------|------------|----------|
| `frontend/` | Large | Medium | ✅ Yes |
| `backend/` | Medium | Medium | ✅ Yes |
| `shared/` | Small | Low | ✅ Yes |
| `docs/` | Large | Low | ✅ Yes |
| `infrastructure/` | Medium | High | ❌ No |
| `templates/` | Large | Medium | ❌ No |
| `tests/` | Small | Medium | ❌ No |

## 🎯 Recommendations by Use Case

### I just want to try it out
**Keep**: `frontend/`, `backend/`, `shared/`, `docs/`  
**Remove**: `infrastructure/`, `templates/`, `tests/`

### I want to deploy to production
**Keep**: Everything except `tests/`  
**Remove**: `tests/` (unless you're modifying code)

### I want to customize for my university
**Keep**: Everything  
**Use**: `templates/` for examples, edit `shared/gameData.json`

### I want to contribute code
**Keep**: Everything  
**Use**: `tests/` to verify your changes

## 🗑️ Can I Delete Optional Folders?

**Yes!** You can safely delete:
- `infrastructure/` - If not using AWS
- `templates/` - After you've set up your configuration
- `tests/` - If not contributing code

The application will run perfectly fine without them.

## 📝 Summary

**Minimum to run**: 4 folders (frontend, backend, shared, docs)  
**Recommended**: 7 folders (add infrastructure, templates, tests)  
**Current**: 7 folders (complete package)

Choose what works for your needs! The core application is lightweight and doesn't require the optional folders.