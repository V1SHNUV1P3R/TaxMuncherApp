# TaxMuncher
## An AI-powered mobile app that scans your paper-receipts and automates the bookkeeping.

## The problem

An average household makes at least roughly 200 purchases a month. Every purchase includes sales tax and usually people do not track the exact amount of sales tax paid and do not account during the tax filing but by accounting the sales tax, a person can deduct their total yearly sales tax during their tax filings. This project is supposed to help the user have the ability to reduce their taxes from their paper receipts by tracking the sales tax over the year. By automating the book-keeping, they don't need to carry a lot of paper around and manually track the sales tax that they paid, saving time and resources.

## How it works

The app will start by having the user make an account, which the user has their own database to add their receipts. When a user presses the "Add receipt" button The user can either manually add their details, or take a photo of the receipt, then the photo is then sent to an OCR provided by an AI. Which is then automatically transferred to the details, allowing the user to review for mistakes if the AI made any. Once they've reviewed, the user can add it to their database. As the year progresses and purchases start rising, the database will store all of the user's receipts, and when tax season comes, they're able to provide a full CSV so that they can input the sales tax as a deductible on their tax filings.

## Tech Stack

Frontend: Typescript(Expo React Native)
Backend: Javascript(health.test) + Typescript
Database: Supabase
AI: Google AI Studio(Hydrogen-4)



## HOW TO USE:

Prerequisites:

- DOWNLOAD Expo Go(For testing)
- Create an account on Expo Go

1. Clone the repo
2. In the terminal, CD into the project folder and run: "npm install"
3. cd into the backend and run: "cd backend" and then "npm install"
4. Get the keys(Will not share here for security reasons, Directly message me for keys)
5. Run the servers

5a. From the project root, run `npm run backend`.
5b. For a local backend, connect the phone and computer to the same Wi-Fi. In the project root's `.env.local`, set `EXPO_PUBLIC_RECEIPT_AI_URL=http://<computer-wifi-ip>:3000/api/receipts/analyze` using the computer's current Wi-Fi IPv4 address. Update it when that address changes.
5c. In a second terminal at the project root, run `npx expo start --tunnel`. This tunnel serves the app. Receipt scans connect directly to the backend address in `.env.local`.

The QR Code will be created, and then you can tunnel into the app.


## Project Roadmap

- [x] Fix receipt photo uploads on iPhone
- [x] Connect the app to the backend
- [x] Successfully analyze a receipt with Gemini
- [x] Add comments explaining the AI code
- [x] Test scanning with different receipt formats
- [ ] Created the official Turmeric Icon
- [ ] .csv file creation for taxes
