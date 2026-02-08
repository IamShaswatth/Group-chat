# Anonymous Chat App

A real-time, anonymous group chat application with a minimalist terminal/hacker aesthetic. Designed for secure, fleeting conversations with auto-assigned identities and a strict access gate.

## Features

- **Secure Access Gate**: Entry requires a pre-defined access code.
- **Anonymous Identity**: Users verify with a code and are assigned a random, anonymous ID (e.g., `user-x7a2`).
- **Real-time Messaging**: Instant message delivery using Socket.IO.
- **Terminal Aesthetic**: Monospace fonts, green-on-black UI, and command-line style interactions.
- **System Notifications**: Join/Leave notifications for user tracking.
- **Typing Indicators**: See when others are typing in real-time.

## Tech Stack

### Frontend
- **React**: UI library for building the interface.
- **Vite**: Fast build tool and development server.
- **Socket.IO Client**: For real-time bi-directional event-based communication.

### Backend
- **Node.js & Express**: Backend server environment.
- **Socket.IO**: Real-time event-based communication library.
- **Dotenv**: Environment variable management.

## Prerequisites

- Node.js (v14 or higher)
- npm (Node Package Manager)

## Installation & Setup

### 1. Backend Setup

Navigate to the backend directory and install dependencies:

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory with the following variables:

```env
PORT=3001
ACCESS_CODE=your_secret_code_here
```

Start the backend server:

```bash
npm start
# or for development with nodemon
npm run dev
```

The server will start on `http://localhost:3001`.

### 2. Frontend Setup

Navigate to the frontend directory and install dependencies:

```bash
cd frontend
npm install
```

Start the development server:

```bash
npm run dev
```

The frontend will start on the URL provided by Vite (typically `http://localhost:5173`).

## Usage

1. Open the frontend URL in your browser.
2. Enter the `ACCESS_CODE` configured in your backend `.env` file.
3. Start chatting! Your identity is anonymous and resets if you refresh or reconnect.

## Project Structure

```
/
├── backend/         # Node.js/Express server
│   ├── index.js     # Server entry point
│   ├── utils.js     # Helper functions
│   └── ...
├── frontend/        # React application
│   ├── src/         # Source code
│   │   ├── components/ # Chat & UI components
│   │   └── ...
│   └── ...
└── README.md        # Project documentation
```

## Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.

## License

[ISC](https://opensource.org/licenses/ISC)
