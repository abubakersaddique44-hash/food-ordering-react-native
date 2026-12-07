# BiteBox — Food Ordering App 🍔

BiteBox is a beginner-friendly food ordering mobile app built with **React Native and Expo**. Users can browse a small food menu, view dish details, add items to a cart, and place a demo order.

## Features

- Home screen with food categories and popular dishes
- Search dishes by food or restaurant name
- Filter the menu by category
- View food details, descriptions, ratings, and prices
- Add food to the cart
- Increase, decrease, or remove cart quantities
- Clear the entire cart with a confirmation message
- Automatic subtotal, delivery fee, and total calculation
- Scrollable checkout with customer name, delivery address, and payment-method selection
- Keyboard-aware checkout layout for easier form entry
- Basic order confirmation and order history
- Profile screen to edit customer name and delivery address
- Empty states for cart and orders
- Search-results empty state with a button to clear filters

## Built with

- React Native
- Expo SDK 54
- JavaScript
- React Hooks (`useState` and `useMemo`)

## Run the project

Make sure Node.js is installed, then run:

```bash
npm install
npx expo start
```

Open the project with Expo Go by scanning the QR code, or use the Expo terminal shortcuts to launch an available emulator.

## Current project scope

This repository contains a **front-end portfolio/demo application**. Menu data is stored in a simple JavaScript array, while cart, profile, and order information is managed with React state. This means that the information resets when the app is reloaded.

The project does not currently include a backend, user authentication, live restaurant data, persistent database, or real payment processing. The payment choices are for demonstration only.

## Learning focus

The app is intentionally kept simple so a beginner can understand and explain its components, props, state, event handling, list rendering, conditional rendering, and basic calculations.
