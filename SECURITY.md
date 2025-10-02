# Security Policy

## Reporting Security Vulnerabilities

If you discover a security vulnerability in this project, please report it responsibly:

1. **Do not** create a public GitHub issue for security vulnerabilities
2. Email the maintainers directly with details of the vulnerability
3. Allow reasonable time for the issue to be addressed before public disclosure

## Security Best Practices

### Environment Variables
- Never commit `.env` files containing real credentials
- Use `.env.example` files to document required environment variables
- Set up proper secrets management in production environments

### API Keys and Credentials
- All API keys should be stored as environment variables
- Use IAM roles instead of hardcoded AWS credentials when possible
- Rotate API keys regularly
- Use least-privilege access principles

### Dependencies
- Regularly update dependencies to patch security vulnerabilities
- Use `npm audit` or `pip-audit` to check for known vulnerabilities
- Pin dependency versions in production

### Build Artifacts
- Never commit build artifacts that may contain embedded secrets
- Ensure build processes use environment variables for configuration
- Clean build directories before creating releases

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 1.0.x   | :white_check_mark: |

## Security Checklist for Contributors

Before submitting code:
- [ ] No hardcoded credentials or API keys
- [ ] Environment variables used for all sensitive configuration
- [ ] Build artifacts excluded from version control
- [ ] Dependencies are up to date
- [ ] No sensitive data in commit history