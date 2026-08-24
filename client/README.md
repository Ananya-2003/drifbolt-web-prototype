# ⚡ DrifBolt - Smart Insole Web Prototype

DrifBolt is a full-stack web application designed to act as a dashboard for smart footwear/insoles. It connects to Bluetooth Low Energy (BLE) sensors to track live gait metrics, steps, and symmetry, and saves session data to a cloud database.

## 🚀 Features Implemented

1. **Mobile-First Responsive UI:** 
   - A clean, app-like interface built with React.
   - Dynamically adapts to any phone screen size.
   - Includes a bottom navigation bar for switching between Dashboard and History.

2. **Web Bluetooth API Integration:**
   - Seamlessly pairs with BLE devices (simulated currently via mobile BLE apps like LightBlue).
   - Reads incoming data packets wirelessly.

3. **Live Telemetry & Dashboard:**
   - Real-time updates for Steps, Cadence (SPM), and Left/Right Gait Symmetry.
   - Dynamic session timer and active state management.

4. **Session Management & Cloud Storage:**
   - **Start/Stop Sessions:** Initiates workout sessions and packages the data.
   - **MongoDB Atlas Integration:** Saves completed session data securely to the cloud.

5. **Session History View:**
   - Fetches historical workout data from the database.
   - Displays formatted cards showing past activity duration, total steps, and average symmetry.

## 🛠️ Tech Stack
- **Frontend:** React.js, CSS3 (Mobile-first design)
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas (Mongoose ODM)
- **Hardware Communication:** Web Bluetooth API

## ⚙️ How to Run Locally

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### 1. Backend Setup
1. Open a terminal and navigate to the `server` directory: `cd server`
2. Install dependencies: `npm install`
3. Create a `.env` file in the `server` folder and add your MongoDB connection string:
   `MONGO_URI=your_mongodb_connection_string_here`
4. Start the server: `npm run dev` (Runs on port 5000)

### 2. Frontend Setup
1. Open a second terminal and navigate to the `client` directory: `cd client`
2. Install dependencies: `npm install`
3. Start the React app: `npm run dev`
4. Open the provided localhost link in a Chrome/Edge browser (required for Web Bluetooth API).