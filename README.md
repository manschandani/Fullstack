# Reading Compass (The Scriptorium)

> A modern reading recommendation application that bridges Books, Light Novels, and Academic Papers using AI-powered recommendations

[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.x-blue.svg)](https://expressjs.com/)
[![Gemini AI](https://img.shields.io/badge/Powered%20by-Gemini%20AI-orange.svg)](https://ai.google.dev/)

## Features

- **Smart Recommendations**: Personalized suggestions across three distinct content categories
- **Web-Grounded**: Real-time recommendations based on current web data via Google Search
- **Modern Interface**: Clean dark theme with amber accents and smooth animations
- **Secure Architecture**: API keys protected server-side, never exposed to clients
- **Responsive Design**: Optimized for both desktop and mobile devices

## Quick Start

### Prerequisites
- Node.js 18+ installed
- Google Gemini API key ([Get one here](https://ai.google.dev/))

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Paranjoy-Bordoloi/BOOK.git
   cd BOOK
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env and add your GEMINI_API_KEY
   ```

4. **Start the server**
   ```bash
   npm start
   ```

5. **Open your browser**
   ```
   http://localhost:3000
   ```

## Architecture

### Backend (Express.js)
- **Static hosting**: Serves frontend files from `public/`
- **API proxy**: Securely forwards requests to Google's Gemini API
- **Routes**: Multi-page application with dedicated HTML pages
- **Environment**: Uses `.env` for configuration

### Frontend (Vanilla JS + Tailwind)
- **No build step**: Direct HTML/CSS/JS for simplicity
- **Shared logic**: `app.js` handles all page interactions
- **Responsive design**: Tailwind CSS via CDN
- **Interactive elements**: Sliders, search, and dynamic content

### API Integration
```
Browser → Express Proxy → Google Gemini API
                ↓
         Grounded web results with citations
```

## Project Structure

```
BOOK/
├── public/              # Frontend assets
│   ├── index.html      # Home page with search & discovery
│   ├── results.html    # Search results & recommendations
│   ├── featured.html   # Curated content sliders
│   ├── about.html      # Project information
│   └── app.js          # Shared frontend logic
├── server.js           # Express server & API proxy
├── package.json        # Dependencies & metadata
├── .env.example        # Environment template
└── README.md           # Documentation
```
## Usage

### Search for Recommendations
1. Select a category: **Books**, **Academic Papers**, or **Light Novels**
2. Enter your topic (e.g., "space opera", "AI ethics", "cultivation novels")
3. Receive 3 grounded recommendations with optional citations

### Browse Featured Content
- Explore curated selections in each category
- Generate quick synopses for any item
- Discover new topics through the discovery grid

### Generate Ideas
- Use the title generator for creative writing inspiration
- Get AI-powered title and tagline suggestions

## Configuration

### Environment Variables
| Variable | Description | Required |
|----------|-------------|----------|
| `GEMINI_API_KEY` | Google Gemini API key | Yes |
| `PORT` | Server port (default: 3000) | No |

### Customization
- **Colors**: Modify amber/gold theme in CSS files
- **Categories**: Update mock data in `app.js`
- **Prompts**: Adjust system prompts for different recommendation styles

## Deployment

### Local Development
```bash
npm start
# Server runs on http://localhost:3000
```

### Production Deployment
1. Set `NODE_ENV=production`
2. Update CORS settings in `server.js` for your domain
3. Use a process manager like PM2:
   ```bash
   npm install -g pm2
   pm2 start server.js --name "reading-compass"
   ```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- **Google Gemini AI** for powerful language understanding
- **Tailwind CSS** for beautiful, responsive design
- **Express.js** for the robust backend framework

## Issues & Support

Found a bug or have a suggestion? Please [open an issue](https://github.com/Paranjoy-Bordoloi/BOOK/issues).

---

**Built for readers, researchers, and novel enthusiasts everywhere.**