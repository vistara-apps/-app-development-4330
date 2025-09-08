# LegalEase Frame

**Understand your rights, act with confidence.**

LegalEase Frame is a Farcaster-based application that empowers users with plain-language legal information and actionable guidance for everyday situations. Built as a Base Mini App with AI-powered legal assistance.

## 🌟 Features

### Core Features
- **Plain-Language Legal Summaries**: Clear, easy-to-understand explanations of common legal rights and procedures
- **Jurisdiction-Specific Guidance**: Tailored legal information based on user's geographic location
- **Actionable Next Steps**: Step-by-step guidance on what actions to take to resolve legal issues
- **Templated Legal Communications**: Pre-written letters, forms, and messages for common legal scenarios
- **Legal Resource Linking**: Citations to relevant laws and links to official sources or professional help

### Technical Features
- **Farcaster Frame Integration**: Native Farcaster Frame experience
- **AI-Powered Advice**: OpenAI/OpenRouter integration for intelligent legal guidance
- **Micro-transaction Support**: Pay-per-query pricing model
- **MongoDB Database**: Scalable data storage for users, queries, and templates
- **RESTful API**: Comprehensive API for all legal information services

## 🏗️ Architecture

### Backend (Node.js/Express)
```
server/
├── models/           # MongoDB schemas
├── routes/           # API endpoints
├── services/         # External service integrations
├── middleware/       # Authentication & validation
└── index.js         # Main server file
```

### Data Models
- **User**: Farcaster ID, wallet address, jurisdiction, usage stats
- **Query**: Legal questions, AI responses, payment status
- **LegalInformation**: Curated legal content by jurisdiction/category
- **Template**: Document templates with customizable fields

### API Endpoints

#### Frame Endpoints
- `GET /frame` - Frame metadata and HTML
- `POST /api/frame/action` - Handle frame interactions
- `GET /api/frame/image` - Generate frame images
- `POST /api/frame/advice` - Process legal advice requests

#### Core API
- `POST /api/queries` - Submit legal queries
- `GET /api/queries/history/:userId` - User query history
- `GET /api/templates` - Browse document templates
- `POST /api/templates/:id/generate` - Generate documents
- `GET /api/legal-info` - Browse legal information
- `POST /api/auth/farcaster` - Farcaster authentication

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB
- OpenAI API key or OpenRouter API key
- Neynar API key (for Farcaster integration)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/vistara-apps/legalease-frame.git
   cd legalease-frame
   ```

2. **Install server dependencies**
   ```bash
   cd server
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your API keys and configuration
   ```

4. **Start MongoDB**
   ```bash
   # Using Docker
   docker run -d -p 27017:27017 --name mongodb mongo:latest
   
   # Or use your local MongoDB installation
   mongod
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

The server will start on `http://localhost:3001`

### Environment Configuration

Create a `.env` file in the server directory:

```env
# Required
MONGODB_URI=mongodb://localhost:27017/legalease
OPENAI_API_KEY=your-openai-api-key
NEYNAR_API_KEY=your-neynar-api-key
JWT_SECRET=your-jwt-secret

# Optional
PORT=3001
NODE_ENV=development
BASE_URL=http://localhost:3001
```

## 🔧 API Usage

### Submit a Legal Query
```bash
curl -X POST http://localhost:3001/api/queries \
  -H "Content-Type: application/json" \
  -d '{
    "queryString": "My landlord is trying to evict me without proper notice",
    "jurisdiction": "California",
    "farcasterId": "12345",
    "walletAddress": "0x..."
  }'
```

### Generate a Document Template
```bash
curl -X POST http://localhost:3001/api/templates/demand-letter-001/generate \
  -H "Content-Type: application/json" \
  -d '{
    "userData": {
      "recipientName": "John Doe",
      "senderName": "Jane Smith",
      "date": "2024-01-15",
      "amount": "$500"
    }
  }'
```

### Browse Legal Information
```bash
curl "http://localhost:3001/api/legal-info?category=housing&jurisdiction=California"
```

## 🎯 Farcaster Frame Integration

The application provides a native Farcaster Frame experience:

1. **Frame Discovery**: Users discover the frame through Farcaster casts
2. **Interactive Interface**: Click buttons to navigate through legal topics
3. **Input Collection**: Text input for legal questions
4. **AI Processing**: Real-time legal advice generation
5. **Response Display**: Formatted legal guidance within the frame

### Frame Flow
```
Initial Frame → Topic Selection → Query Input → AI Processing → Advice Display
```

## 💰 Business Model

**Micro-transactions**: Pay-per-query model with tiered pricing
- Basic legal advice: $0.01 per query
- Document generation: $0.05 per template
- Premium features: Variable pricing

## 🔒 Security & Privacy

- **JWT Authentication**: Secure user sessions
- **Input Validation**: Comprehensive request validation
- **Rate Limiting**: Protection against abuse
- **Data Encryption**: Secure storage of sensitive information
- **Legal Disclaimers**: Clear boundaries between information and advice

## 🧪 Testing

```bash
# Run tests
npm test

# Run with coverage
npm run test:coverage
```

## 📦 Deployment

### Production Environment Variables
```env
NODE_ENV=production
BASE_URL=https://your-domain.com
MONGODB_URI=mongodb+srv://...
# Add all required API keys
```

### Docker Deployment
```bash
# Build image
docker build -t legalease-frame .

# Run container
docker run -p 3001:3001 --env-file .env legalease-frame
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 Legal Disclaimer

LegalEase Frame provides general legal information, not legal advice. The information provided:

- Is for educational purposes only
- Should not be relied upon as legal advice
- May not be current or complete
- Does not create an attorney-client relationship

Always consult with a qualified attorney for specific legal matters.

## 📞 Support

- **Documentation**: [API Docs](./docs/api.md)
- **Issues**: [GitHub Issues](https://github.com/vistara-apps/legalease-frame/issues)
- **Farcaster**: [@legalease](https://warpcast.com/legalease)

## 📜 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

**Built with ❤️ for the Farcaster community**
