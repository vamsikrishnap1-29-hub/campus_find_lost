# Changes made during the requirement check
- routes/items.js: user search text is now escaped before use in MongoDB regular expressions (prevents regex denial of service).
- routes/items.js: "newest" and "oldest" sorting both use the item date (consistent custom date-sorting feature).
- routes/items.js: deleting a listing also deletes its uploaded image file.
- public/index.html, public/js/app.js, public/css/style.css: added the location filter (the API already supported it) and an Edit window on My listings (the API already supported updates).
- package.json: multer upgraded to ^2.0.2 (earlier session). Root-level stray package.json (npm, run, seed) removed.
- postman/: added CampusFind_Full_API_Tests.postman_collection.json (46 requests, automatic tokens and IDs, pass/fail checks) and CampusFind_Local.postman_environment.json.
