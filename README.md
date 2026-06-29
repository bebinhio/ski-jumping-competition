# Ski Jumping Tournament Manager

A web-based ski jumping tournament manager application optimized for touch devices, such as tablets. It allows users to simulate full ski jumping competitions, score jumpers based on distance and style, and track overall standings throughout the season or tournament.

## Features
- **Tournament Setup**: Choose from multiple ski jumping hills and a database of jumpers to create your custom competition.
- **Round Management**: Play realistically through qualifications, 1st round, and the 2nd (final) round.
- **Advanced Scoring System**: Automatically calculates the total score based on the hill's K-point, jump distance, and 5 judges' notes (automatically dropping the highest and lowest).
- **World Cup Standings**: Tracks overall points across multiple competitions using the official FIS scoring system (100, 80, 60, 50...).
- **Save/Load System**: Progress is seamlessly saved locally via `localStorage` and permanently on the server via PHP.
- **Touch-Friendly UI**: Includes a custom on-screen numpad for easy and fast input on tablets and mobile devices.

## Technical Stack
- **Frontend**: HTML5, CSS3 (Grid, Flexbox), Vanilla JavaScript (ES6+).
- **Backend**: PHP (for basic save, load, and delete operations).
- **Storage**: JSON files acting as a lightweight database.

## Installation
1. Clone the repository to a web server supporting PHP.
2. Ensure the `data/competitions/` directory has write permissions (chmod 775 or 777 depending on server configuration) to allow the app to save progress.
3. Access `index.php` through a modern web browser.

## License
All rights reserved.
