# Dublin Treasure Hunt - Frequently Asked Questions

## Table of Contents

1. [General Questions](#general-questions)
2. [Installation & Setup](#installation--setup)
3. [Configuration](#configuration)
4. [Deployment](#deployment)
5. [Customization](#customization)
6. [Performance](#performance)
7. [Security](#security)
8. [Troubleshooting](#troubleshooting)
9. [Mobile & Accessibility](#mobile--accessibility)
10. [AWS & Infrastructure](#aws--infrastructure)

## General Questions

### What is Dublin Treasure Hunt?

Dublin Treasure Hunt is an open-source campus engagement platform designed for universities worldwide. It provides an interactive mobile-first treasure hunt experience with modern UI/UX design, GIF character integration, and comprehensive gamification features.

### What makes this platform unique?

- **Mobile-First Design**: Optimized for smartphones with touch-friendly interfaces
- **Adventure-Themed UI**: Modern design system with treasure hunt aesthetics
- **GIF Character Integration**: Interactive character (Koj) with optimized animations
- **Accessibility Compliant**: WCAG 2.1 AA standards with comprehensive testing
- **Performance Optimized**: Core Web Vitals optimized for mobile devices
- **Open Source**: Complete package for global university deployment

### What technologies are used?

**Frontend:**
- React 18 with modern hooks
- Styled Components (being migrated to design system)
- Service Worker for offline functionality
- Web Vitals for performance monitoring

**Backend:**
- Flask 3.1 with RESTful API
- Python 3.8+ with type hints
- Session management with local/cloud storage

**Infrastructure:**
- AWS S3 for asset storage
- DynamoDB for session data
- CloudFront for global CDN
- Docker for containerization

### Is this suitable for my university?

Yes! The platform is designed for global deployment with:
- Customizable branding and content
- Multi-language support framework
- Scalable AWS infrastructure
- Comprehensive documentation
- University-specific configuration templates

## Installation & Setup

### What are the system requirements?

**Minimum Requirements:**
- Node.js 16.0.0+
- Python 3.8+
- 4GB RAM
- 10GB storage space
- Modern web browser

**Recommended:**
- Node.js 18.0.0+
- Python 3.10+
- 8GB RAM
- 20GB storage space
- AWS account for production deployment

### How long does setup take?

- **Development setup**: 15-30 minutes
- **Production deployment**: 2-4 hours (including AWS configuration)
- **Full customization**: 1-2 days (depending on requirements)

### Can I run this locally for testing?

Yes! The platform includes a complete local development environment:

```bash
# Quick start
git clone https://github.com/your-org/dublin-treasure-hunt.git
cd dublin-treasure-hunt
npm run install:all
npm run start:dev
```

### Do I need AWS for development?

No, AWS is only required for production deployment. Local development uses:
- Local file storage instead of S3
- SQLite instead of DynamoDB
- Local session management

### What if I don't have Docker experience?

Docker is optional. You can run the application directly:
- Frontend: `npm start` (runs on port 3000)
- Backend: `python app.py` (runs on port 5000)

Docker is recommended for production deployment but not required for development.

## Configuration

### How do I customize the game content?

Edit the `shared/gameData.json` file:

```json
{
  "locations": [
    {
      "id": "your-location-1",
      "name": "Your Campus Building",
      "description": "Custom description",
      "coordinates": { "lat": 0.0, "lng": 0.0 },
      "tasks": [
        {
          "question": "Your custom question?",
          "answer": "expected answer",
          "points": 10
        }
      ]
    }
  ]
}
```

### How do I change the branding?

Update the branding configuration in `frontend/src/config/branding.js`:

```javascript
export const brandingConfig = {
  universityName: 'Your University',
  primaryColor: '#your-color',
  logo: '/assets/your-logo.png',
  // ... other branding options
};
```

### Can I add my own character instead of Koj?

Yes! Replace the character assets and update the configuration:

1. Add your GIF files to the assets folder
2. Update `gameData.json` with new character information
3. Optimize GIFs for mobile performance (we provide tools for this)

### How do I configure different difficulty levels?

The platform supports multiple difficulty configurations:

```json
{
  "difficulties": {
    "easy": { "points_multiplier": 1.0, "hints_available": 3 },
    "normal": { "points_multiplier": 1.2, "hints_available": 2 },
    "hard": { "points_multiplier": 1.5, "hints_available": 1 }
  }
}
```

### Can I integrate with our existing student systems?

Yes, the platform provides integration points for:
- Student authentication systems (LDAP, SAML, OAuth)
- Learning Management Systems (LMS)
- Student information systems
- Campus mapping systems

## Deployment

### What deployment options are available?

1. **Local Development**: For testing and development
2. **Docker Deployment**: Containerized deployment on any platform
3. **AWS Deployment**: Scalable cloud deployment with CDN
4. **Hybrid Deployment**: Frontend on CDN, backend on-premises

### How do I deploy to production?

Follow our comprehensive deployment guide:

```bash
# 1. Build production assets
npm run build

# 2. Deploy to AWS (automated)
npm run deploy:aws

# 3. Verify deployment
npm run health:check
```

### What about SSL certificates?

For AWS deployment:
- Use AWS Certificate Manager for free SSL certificates
- CloudFront automatically handles HTTPS

For custom deployment:
- Use Let's Encrypt for free certificates
- Configure your web server (Nginx/Apache) for HTTPS

### How do I handle multiple environments?

The platform supports multiple environments:

```bash
# Development
npm run deploy:dev

# Staging
npm run deploy:staging

# Production
npm run deploy:prod
```

Each environment has separate configuration files and AWS resources.

### Can I deploy without AWS?

Yes! Alternative deployment options:

1. **Google Cloud Platform**: Use Cloud Storage + Cloud Run
2. **Microsoft Azure**: Use Blob Storage + App Service
3. **Self-hosted**: Use any VPS with Docker
4. **University Infrastructure**: Deploy on campus servers

## Customization

### How extensive is the customization support?

The platform is designed for extensive customization:

- **Visual Branding**: Colors, fonts, logos, themes
- **Content**: Locations, tasks, characters, storylines
- **Features**: Enable/disable functionality
- **Integrations**: Connect to existing systems
- **Languages**: Multi-language support framework

### Can I modify the source code?

Absolutely! The platform is open source (MIT license):
- Full source code access
- Comprehensive documentation
- Modular architecture for easy modifications
- Community support for custom development

### How do I add new features?

1. **Frontend Features**: Add React components in `frontend/src/components/`
2. **Backend Features**: Add Flask routes in `backend/custom_routes.py`
3. **Database Changes**: Update schema and migration scripts
4. **Testing**: Add tests for new functionality

### Is there a plugin system?

While not a traditional plugin system, the platform supports:
- Custom component injection
- API endpoint extensions
- Configuration-based feature toggles
- Third-party service integrations

### Can I change the game mechanics?

Yes! The game mechanics are configurable:
- Point systems and scoring
- Achievement criteria
- Progress tracking
- Task types and validation
- Hint systems

## Performance

### What performance can I expect?

The platform is optimized for mobile performance:
- **Lighthouse Score**: 90+ across all metrics
- **Core Web Vitals**: Optimized for mobile devices
- **Loading Time**: < 3 seconds on 3G networks
- **Bundle Size**: < 500KB initial load

### How do I optimize for my region?

1. **CDN Configuration**: Use regional CloudFront distributions
2. **Asset Optimization**: Compress images and GIFs for your audience
3. **Caching Strategy**: Configure appropriate cache headers
4. **Database Location**: Deploy DynamoDB in your region

### What about offline functionality?

The platform includes comprehensive offline support:
- Service Worker caching for critical assets
- Offline game state management
- Sync when connection is restored
- Offline-first design patterns

### How do I monitor performance?

Built-in monitoring includes:
- Web Vitals tracking
- Error monitoring and reporting
- Performance metrics dashboard
- AWS CloudWatch integration

### Can I optimize for low-end devices?

Yes! The platform includes:
- Progressive enhancement
- Reduced motion support
- Battery-aware features
- Memory usage optimization
- Adaptive performance based on device capabilities

## Security

### Is the platform secure?

The platform follows security best practices:
- **Input Validation**: All user inputs are validated and sanitized
- **HTTPS Enforcement**: All traffic encrypted in transit
- **Data Protection**: Minimal data collection with encryption at rest
- **Security Headers**: Comprehensive security header configuration
- **Regular Updates**: Automated dependency updates and security patches

### What data is collected?

Minimal data collection for functionality:
- Player name (for session management)
- Game progress (for scoring)
- Performance metrics (for optimization)
- Error logs (for debugging)

No personal information is required or stored permanently.

### How do I ensure GDPR compliance?

The platform is designed for GDPR compliance:
- Minimal data collection
- Clear consent mechanisms
- Data deletion capabilities
- Privacy-first design
- Comprehensive privacy documentation

### What about student privacy?

Student privacy is prioritized:
- No authentication required for basic gameplay
- Optional integration with existing student systems
- Configurable data retention policies
- Anonymous gameplay options

### How are sessions secured?

Session security includes:
- Secure session tokens
- Automatic session expiration
- CSRF protection
- Rate limiting
- Input validation

## Troubleshooting

### The application won't start

**Common solutions:**

1. **Check Node.js version**: `node --version` (should be 16.0.0+)
2. **Clear cache**: `rm -rf node_modules package-lock.json && npm install`
3. **Check ports**: Ensure ports 3000 and 5000 are available
4. **Environment variables**: Verify `.env` files are configured correctly

### GIF animations aren't loading

**Troubleshooting steps:**

1. **Check file paths**: Verify GIF files exist in the correct location
2. **File size**: Ensure GIFs are under 2MB for optimal performance
3. **CORS configuration**: Check S3 bucket CORS settings
4. **Network tab**: Use browser dev tools to check for 404 errors

### AWS deployment fails

**Common issues:**

1. **Credentials**: Verify AWS credentials are configured correctly
2. **Permissions**: Ensure IAM user has necessary permissions
3. **Region**: Check AWS region configuration
4. **Bucket names**: S3 bucket names must be globally unique

### Performance is slow

**Optimization steps:**

1. **Run Lighthouse audit**: `npm run performance:test`
2. **Check bundle size**: `npm run build:analyze`
3. **Optimize images**: Use WebP format and appropriate sizes
4. **Enable caching**: Configure CloudFront or local caching

### Database connection errors

**Solutions:**

1. **Local development**: Check if local database files exist
2. **AWS DynamoDB**: Verify table exists and permissions are correct
3. **Connection strings**: Check database URL configuration
4. **Network**: Ensure network connectivity to database

## Mobile & Accessibility

### Is the platform mobile-friendly?

Yes! The platform is mobile-first:
- Responsive design for all screen sizes
- Touch-optimized interfaces (44px minimum touch targets)
- Gesture support (tap, swipe, pinch)
- Offline functionality for mobile networks
- Battery-aware features

### What accessibility features are included?

Comprehensive accessibility support:
- **WCAG 2.1 AA compliance**
- Screen reader support
- Keyboard navigation
- High contrast mode
- Reduced motion support
- Alternative text for all images
- Proper heading structure
- Focus management

### How do I test accessibility?

Built-in accessibility testing:

```bash
# Run accessibility tests
npm run accessibility:test

# Generate accessibility report
pa11y http://localhost:3000 --reporter html > accessibility-report.html
```

### Can students use assistive technologies?

Yes! The platform supports:
- Screen readers (NVDA, JAWS, VoiceOver)
- Keyboard-only navigation
- Voice control software
- Switch navigation
- Magnification software

### What about different languages?

Multi-language support framework:
- Text externalization system
- Right-to-left language support
- Cultural adaptation templates
- Timezone and date format localization

## AWS & Infrastructure

### What AWS services are required?

**Required services:**
- S3 (asset storage)
- DynamoDB (session data)

**Optional services:**
- CloudFront (CDN)
- Lambda (serverless backend)
- API Gateway (API management)
- CloudWatch (monitoring)

### What are the AWS costs?

Estimated monthly costs for 1000 active users:
- **S3**: $5-10 (storage and requests)
- **DynamoDB**: $5-15 (read/write capacity)
- **CloudFront**: $10-20 (data transfer)
- **Total**: $20-45/month

Costs scale with usage. Free tier covers initial testing.

### Can I use other cloud providers?

Yes! The platform can be adapted for:
- **Google Cloud**: Cloud Storage + Firestore
- **Microsoft Azure**: Blob Storage + Cosmos DB
- **Self-hosted**: MinIO + MongoDB/PostgreSQL

### How do I backup my data?

Automated backup strategies:
- S3 versioning and cross-region replication
- DynamoDB point-in-time recovery
- Regular database exports
- Infrastructure as Code (Terraform) for disaster recovery

### What about scaling?

The platform is designed for scale:
- **Auto-scaling**: DynamoDB and Lambda scale automatically
- **CDN**: CloudFront handles global traffic
- **Caching**: Multiple caching layers for performance
- **Load balancing**: Built-in AWS load balancing

### How do I monitor AWS costs?

Cost monitoring tools:
- AWS Cost Explorer
- CloudWatch billing alarms
- AWS Budgets
- Third-party cost monitoring tools

Set up billing alerts to avoid unexpected charges.

---

## Still Have Questions?

### Community Support

- **GitHub Issues**: Report bugs and request features
- **Discussions**: Community Q&A and best practices
- **Wiki**: Community-maintained documentation

### Professional Support

- **Implementation Services**: Professional setup and customization
- **Training**: Staff training for platform management
- **Custom Development**: Feature development and integrations

### Contributing

We welcome contributions:
- Bug reports and fixes
- Feature requests and implementations
- Documentation improvements
- Translation and localization

See our [Contributing Guide](CONTRIBUTING.md) for more information.

### Contact

For specific questions not covered in this FAQ:
- Email: support@dublin-treasure-hunt.org
- GitHub: [Issues](https://github.com/your-org/dublin-treasure-hunt/issues)
- Documentation: [Full Documentation](https://docs.dublin-treasure-hunt.org)