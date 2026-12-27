| API Endpoint | curl | What i did | Status | Content-type | Body Shape | notes |
| :---: | :---:| :---: | :---: | :---: | :---: | :---: |
|GET /api/v1/books| curl --location 'localhost:3000/api/v1/books' | blank bearer token/ No authorization header |401| application/json|{"error": "Authentication is required to access this resource."}||
|GET /api/v1/books| curl --location 'localhost:3000/api/v1/books' \ --header 'Authorization: Bearer dsbjfisflsjf' | garbage token/ tampered/ expired token/ valid token for the user how no longer exist |401| application/json|{"error": "Authentication is required to access this resource."}||
|GET /api/v1/books| fetch |200| application/json|[{"id": 6,"title": "First Books","author": "Deepak Choudhary","status": "want_to_read","rating": "0.0","created_at": "2026-12-24T02:00:44.669Z","updated_at": "2026-12-24T02:00:44.669Z","user_id": 18}]||
|POST /api/v1/books | curl --location 'localhost:3000/api/v1/books' \ --header 'Content-Type: application/json' \ --header 'Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOnsiaWQiOjE4fSwiZXhwIjoxNzk4MDc5NTg4fQ.YrWUjt0xntaoc3NCE0qqwESfULotu_6cCn3nRx0yKLo' \ --data '{"title": "First Books","author": "Deepak Choudhary","rating": 5,"status": "want_to_read"}' | valid request body|201|application/json| {"id": 6,"title": "First Books","author": "Deepak Choudhary","status": "want_to_read","rating": "0.0","created_at": "2026-12-24T02:00:44.669Z","updated_at": "2026-12-24T02:00:44.669Z","user_id": 18} ||
|POST /api/v1/books | curl --location 'localhost:3000/api/v1/books' \ --header 'Content-Type: application/json' \--header 'Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOnsiaWQiOjE5fSwiZXhwIjoxNzk4MDgxNTgwfQ.neKV_-0CwCczHtj6HPOsxsEz-4h2xvi-Hd7DjxKlPgM' \--data '{"title": "First Books","author": "Deepak Choudhary","rating": 6,"status": "want_to_read"}' | valid rating request body|422|application/json| {"rating": ["must be in 0..5"]} ||
|POST /api/v1/books | missing field/ invalid field value |422|application/json| {"title": ["can't be blank"]} ||
|GET /api/v1/books/:id | valid book id in the url|200|application/json| {"id": 6,"title": "First Books","author": "Deepak Choudhary","status": "want_to_read","rating": "0.0","created_at": "2026-12-24T02:00:44.669Z","updated_at": "2026-12-24T02:00:44.669Z","user_id": 18}||
|GET /api/v1/books/:id | invalid book id in url |404|application/json| {"error": {"code": "not_found","message": "The requested resource was not found","request_id": "abca39a7-ac59-418e-8d0e-4ae4cd539277"}}||
|GET /api/v1/books/:id | with other user book id |404|application/json| {"error": {"code": "not_found","message": "The requested resource was not found","request_id": "abca39a7-ac59-418e-8d0e-4ae4cd539277"}}||
|PUT /api/v1/books/:id | invalid book id in url |404|application/json| {"error": {"code": "not_found","message": "The requested resource was not found","request_id": "abca39a7-ac59-418e-8d0e-4ae4cd539277"}}||
|PUT /api/v1/books/:id| valid book id in the url with the body {"title": "Updated title"} | 200|application/json| updated book object||
|PUT /api/v1/books/:id| valid book id in the url with the body {"rating": "6"} | 422|application/json| {"rating": ["must be in 0..5"]}||
|DELETE /api/v1/books/:id| valid book id in the url| 204| |blank||
|DELETE /api/v1/books/:id | invalid book id in url |404|application/json| {"error": {"code": "not_found","message": "The requested resource was not found","request_id": "abca39a7-ac59-418e-8d0e-4ae4cd539277"}}||
|POST /api/v1/sessions| valid request body | 200| application/json|{"token": "token"}||
|POST /api/v1/sessions| to many request | 429| text/html| blank ||
|POST /api/v1/sessions| wrong email/password | 422| application/json| {"message": "Invalid email or password"} ||
|POST /api/v1/users|valid request body | 201 | application/json| { "token": "token" } ||
|POST /api/v1/users| duplicate email |422 | application/json| {"error": ["Email has already been taken"]} ||
|POST /api/v1/users| Wrong Email |422 | application/json| {"error": ["Email is invalid"]} ||
|POST /api/v1/users| Wrong password |200 | application/json| {"token": "token"} |Need to correct the backend behavior password and password_confirmation does not match|
|POST /api/v1/users| missing field |422 | application/json| {"error": ["Email can't be blank","Email is invalid"]} ||
