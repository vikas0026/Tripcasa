<div align="center">

# TripCasa

**A full-stack property listing platform built with Node.js, Express, and MongoDB**

![Node.js](https://img.shields.io/badge/Node.js-22.14.0-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5.x-000000?style=flat-square&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Cloudinary](https://img.shields.io/badge/Cloudinary-Image%20Storage-3448C5?style=flat-square&logo=cloudinary&logoColor=white)
![License](https://img.shields.io/badge/License-ISC-blue?style=flat-square)

TripCasa lets users browse, create, and manage property listings. Authenticated users can post listings with image uploads, and leave reviews on any listing. Authorization is enforced at the owner and author level throughout.

</div>

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Data Models](#data-models)
- [API Reference](#api-reference)
- [Environment Variables](#environment-variables)
- [Getting Started](#getting-started)
- [Database Seeding](#database-seeding)
- [Known Issues](#known-issues)

---

## Features

- User registration, login, and logout via Passport.js local strategy
- Full CRUD for property listings with owner-only edit and delete access
- Per-listing image upload via Multer, stored remotely on Cloudinary
- Review creation and author-only deletion on individual listings
- Server-side request validation using Joi schemas
- Flash messaging for user-facing success and error feedback
- Sessions persisted to MongoDB via connect-mongo with encrypted cookies
- Fallback image for listings submitted without an upload

---

## Tech Stack

| Layer | Library / Service | Version |
|---|---|---|
| Runtime | Node.js | 22.14.0 |
| Web Framework | Express | 5.x |
| ODM | Mongoose | 8.x |
| Templating | EJS + ejs-mate | 3.x / 4.x |
| Authentication | Passport.js, passport-local, passport-local-mongoose | 0.7.x |
| Session Storage | express-session + connect-mongo | — |
| File Upload | Multer + multer-storage-cloudinary | 2.x / 4.x |
| Image CDN | Cloudinary | 2.x |
| Validation | Joi | 18.x |
| Dev Server | Nodemon | 3.x |

---

## Project Structure

```
Tripcasa-main/
├── app.js                        Entry point — middleware, routes, server bootstrap
├── schema.js                     Joi validation schemas for listings and reviews
├── cloudconfig.js                Cloudinary client and multer storage configuration
├── package.json
│
├── modals/
│   ├── listing.js                Mongoose model — Listing
│   ├── review.js                 Mongoose model — Review
│   └── user.js                   Mongoose model — User (with passport-local-mongoose)
│
├── init/
│   ├── index.js                  Seed script — clears and repopulates the listings collection
│   └── data.js                   Sample listing data array
│
├── public/
│   ├── css/
│   │   ├── style.css             Application-wide styles
│   │   └── rating.css            Star rating component styles
│   └── js/
│       └── script.js             Client-side JavaScript
│
└── views/
    ├── layouts/
    │   └── boilerplate.ejs       Base HTML shell used by all pages
    ├── includes/
    │   ├── navbar.ejs            Navigation bar partial
    │   ├── footer.ejs            Footer partial
    │   └── flash.ejs             Flash message display partial
    ├── listings/
    │   ├── index.ejs             All listings — browse view
    │   ├── show.ejs              Single listing detail with reviews
    │   ├── new.ejs               Create listing form
    │   └── edit.ejs              Edit listing form
    └── users/
        ├── login.ejs             Login form
        └── signup.ejs            Registration form
```

---

## Data Models

<details>
<summary>Listing</summary>

| Field | Type | Constraints / Notes |
|---|---|---|
| `title` | String | Required |
| `description` | String | — |
| `image.url` | String | Defaults to a placeholder Unsplash image if empty |
| `image.filename` | String | Cloudinary public ID |
| `price` | Number | — |
| `location` | String | — |
| `country` | String | — |
| `reviews` | [ObjectId] | References the `review` collection |
| `owner` | ObjectId | References the `User` collection |

</details>

<details>
<summary>Review</summary>

| Field | Type | Constraints / Notes |
|---|---|---|
| `comment` | String | — |
| `rating` | Number | Min 1, Max 5 |
| `createdat` | Date | Defaults to `Date.now()` at schema definition time |
| `author` | ObjectId | References the `User` collection |

</details>

<details>
<summary>User</summary>

| Field | Type | Constraints / Notes |
|---|---|---|
| `email` | String | Required |
| `username` | String | Managed by passport-local-mongoose |
| `hash` + `salt` | String | Managed by passport-local-mongoose |

</details>

---

## API Reference

### Authentication

| Method | Route | Description | Auth |
|---|---|---|---|
| `GET` | `/signup` | Render registration form | Public |
| `POST` | `/signup` | Register a new user and auto-login | Public |
| `GET` | `/login` | Render login form | Public |
| `POST` | `/login` | Authenticate and start session | Public |
| `GET` | `/logout` | Destroy session and redirect | Public |

### Listings

| Method | Route | Description | Auth |
|---|---|---|---|
| `GET` | `/listings` | Display all listings | Public |
| `GET` | `/listings/new` | Render create listing form | Authenticated |
| `POST` | `/listings` | Create a listing with image upload | Authenticated |
| `GET` | `/listings/:id` | Display a single listing with reviews | Public |
| `GET` | `/listings/:id/edit` | Render edit form | Authenticated + Owner |
| `PUT` | `/listings/:id` | Update listing fields and image | Authenticated + Owner |
| `DELETE` | `/listings/:id` | Delete a listing | Authenticated + Owner |

### Reviews

| Method | Route | Description | Auth |
|---|---|---|---|
| `POST` | `/listings/:id/reviews` | Add a review to a listing | Authenticated |
| `DELETE` | `/listings/:id/reviews/:review_id` | Delete a review | Authenticated + Author |

---

## Environment Variables

Create a `.env` file in the project root. It is excluded from version control by `.gitignore`.

```dotenv
atlasdb_url=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<dbname>
secret=<a_long_random_string>
cloud_name=<your_cloudinary_cloud_name>
cloud_api_key=<your_cloudinary_api_key>
cloud_api_secret=<your_cloudinary_api_secret>
```

| Variable | Description |
|---|---|
| `atlasdb_url` | MongoDB Atlas connection string |
| `secret` | Signs session cookies and encrypts the session store |
| `cloud_name` | Cloudinary account cloud name |
| `cloud_api_key` | Cloudinary API key |
| `cloud_api_secret` | Cloudinary API secret |

> When `NODE_ENV` is `production`, dotenv is not loaded and these variables must be injected by the hosting platform (e.g. Render, Railway, or a `.env` equivalent).

---

## Getting Started

### Prerequisites

- Node.js 22.14.0 or later
- A MongoDB Atlas cluster
- A Cloudinary account

### Installation

```bash
git clone https://github.com/<your-username>/tripcasa.git
cd tripcasa
npm install
```

### Configuration

Create a `.env` file in the root directory using the template in the [Environment Variables](#environment-variables) section.

### Running

```bash
# Production
node app.js

# Development (auto-restart on file changes)
npx nodemon app.js
```

The server starts on port `8080`. Visit `http://localhost:8080/listings`.

---

## Database Seeding

A seed script under `init/` drops the existing listings collection and repopulates it with sample data.

Before running it, open `init/index.js` and replace the hardcoded `owner` value with a valid `User._id` from your database:

```js
owner: '<your_user_object_id>'
```

Then execute:

```bash
node init/index.js
```

> The seed script connects to a local MongoDB instance (`mongodb://127.0.0.1:27017/wanderlust`), not to your Atlas URL. Update the connection string in `init/index.js` if you need to seed Atlas directly.

---

## Known Issues

The following bugs and gaps were identified during review. Each represents a concrete fix required before production deployment.

<details>
<summary>NODE_ENV typo — dotenv always loads</summary>

`app.js` line 1 checks for `"producton"` instead of `"production"`. As a result, dotenv is invoked unconditionally, including in production environments.

```js
// Current (broken)
if (process.env.NODE_ENV != "producton") { ... }

// Fix
if (process.env.NODE_ENV != "production") { ... }
```

</details>

<details>
<summary>Cloudinary config has two typos — folder and format filtering silently ignored</summary>

`cloudconfig.js` passes `floder` (not `folder`) and `allowerdFormats` (not `allowedFormats`) to CloudinaryStorage. Cloudinary ignores unknown keys without warning. Uploads will work but will land in the default folder with no format restriction applied.

```js
// Current (broken)
params: { floder: "wanderlust_dev", allowerdFormats: ["jpg","jpeg","png"] }

// Fix
params: { folder: "wanderlust_dev", allowedFormats: ["jpg", "jpeg", "png"] }
```

</details>

<details>
<summary>Review Joi schema — .required not called, validation not enforced</summary>

In `schema.js`, the review schema calls `.required` as a property reference rather than a method invocation. The constraint is never applied and review submissions bypass server-side validation entirely.

```js
// Current (broken)
review: joi.object({ ... }).required

// Fix
review: joi.object({ ... }).required()
```

</details>

<details>
<summary>Image update guard — typeof check always true</summary>

In the `PUT /listings/:id` route, the guard condition `typeof req.file !== undefined` always evaluates to `true` because `typeof` returns a string, never `undefined`. If no file is uploaded during an update, `req.file` is `undefined` and accessing `req.file.path` throws a TypeError.

```js
// Current (broken)
if (typeof req.file !== undefined) { ... }

// Fix
if (req.file !== undefined) { ... }
```

</details>

<details>
<summary>Architectural — all routes in app.js, no error handling middleware</summary>

All routes are defined directly in `app.js` rather than in dedicated Express Router files. Splitting routes into a `routes/` directory (e.g. `routes/listings.js`, `routes/users.js`) will improve maintainability as the application grows.

Additionally, async route handlers have no centralized error handler. Unhandled rejections will crash the process or produce silent failures. A global error-handling middleware should be added:

```js
app.use((err, req, res, next) => {
    const { status = 500, message = "Something went wrong" } = err;
    res.status(status).render("error", { message });
});
```

</details>
