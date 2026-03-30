# Project Context: 3D Street View Experience

## Overview
An interactive web application that allows users to explore various locations through 360-degree panoramas using the Pannellum library. It features a 2D map interface for location selection and a 3D view for immersive exploration.

## Current State
- **script.js**: Contains the core logic. Now uses **LocalStorage** for persistence, allowing the Admin dashboard to broadcast changes to the map view.
- **admin/**: A new subfolder containing `admin.html`, `admin.js`, and `admin.css`. This is the password-protected dashboard for CRUD operations.
- **credentials.txt**: Stores the default admin access key.
- **Features**: 
    - Full CRUD (Create, Read, Update, Delete) for waypoints via Admin.
    - Drag & Drop local panoramas.
    - Automatic persistence across sessions.

## Objectives
- Improve code organization by separating concerns (HTML, CSS, JS).
- Enhance the UI/UX with better visual feedback and responsiveness.
- Fix bugs in navigation and SVG icons.
- Ensure the project follows the rules defined in `readme.md`.

## Tech Stack
- HTML5
- Vanilla CSS / Tailwind CSS (CDN)
- Javascript (ES6)
- Pannellum (360 Panorama Library)
