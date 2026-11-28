# sandflex
## To do

- [x] start spring api
- [x] midleware
curl -X GET http://localhost:8080/api/transactions/test \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJjbXd6d3R3Z2cwMDAwYnljdmhneTJ6MzRrIiwiZXhwIjoxNzk2NDQ1MDAyfQ.beVpsMog1Ugu7I_CH8QbaCGtK-dfChobh8YrYFdrdY4"

- [] profile api

curl -X GET http://localhost:8080/api/operations/wallet/profile \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJjbXd6d3R3Z2cwMDAwYnljdmhneTJ6MzRrIiwiZXhwIjoxNzk2NDQ1MDAyfQ.beVpsMog1Ugu7I_CH8QbaCGtK-dfChobh8YrYFdrdY4"

curl -X POST http://localhost:8080/api/operations/wallet/regenerate-token \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJjbXd6d3R3Z2cwMDAwYnljdmhneTJ6MzRrIiwiZXhwIjoxNzk2NDQ1MDAyfQ.beVpsMog1Ugu7I_CH8QbaCGtK-dfChobh8YrYFdrdY4"


curl -X POST http://localhost:8080/api/operations/wallet/toggle-wallet \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJjbXd6d3R3Z2cwMDAwYnljdmhneTJ6MzRrIiwiZXhwIjoxNzk2NDQ1MDAyfQ.beVpsMog1Ugu7I_CH8QbaCGtK-dfChobh8YrYFdrdY4"


- [x] send api

curl -X GET http://localhost:8080/api/operations/transaction \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJjbXd6d3R3Z2cwMDAwYnljdmhneTJ6MzRrIiwiZXhwIjoxNzk2NDQ1MDAyfQ.beVpsMog1Ugu7I_CH8QbaCGtK-dfChobh8YrYFdrdY4"


- [x] transaction api

curl -X POST http://localhost:8080/api/operations/transaction/send \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJjbXd6d3R3Z2cwMDAwYnljdmhneTJ6MzRrIiwiZXhwIjoxNzk2NDQ1MDAyfQ.beVpsMog1Ugu7I_CH8QbaCGtK-dfChobh8YrYFdrdY4" \
  -H "Content-Type: application/json" \
  -d '{"receiveToken": "SOME_RECEIVER_TOKEN_HERE", "amount": 10}'


curl -X POST http://localhost:8080/api/operations/transaction/1/accept \
  -H "Authorization: Bearer YOUR_RECEIVER_BEARER_TOKEN"


  curl -X POST http://localhost:8080/api/operations/transaction/1/cancel \
  -H "Authorization: Bearer YOUR_BEARER_TOKEN"
  

- [] withthrow api

curl -X POST http://localhost:8080/api/operations/withdrawal/request \
  -H "Authorization: Bearer YOUR_BEARER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"amount": 50, "note": "Withdrawal to bank account XYZ"}'


  curl -X GET http://localhost:8080/api/operations/withdrawal \
  -H "Authorization: Bearer YOUR_BEARER_TOKEN"


curl -X POST http://localhost:8080/api/operations/withdrawal/1/cancel \
  -H "Authorization: Bearer YOUR_BEARER_TOKEN"

  
- [] notification api

curl -X GET http://localhost:8080/api/operations/notifications \
  -H "Authorization: Bearer YOUR_BEARER_TOKEN"

curl -X GET http://localhost:8080/api/operations/notifications \
  -H "Authorization: Bearer YOUR_BEARER_TOKEN"

- [] front end 
      - [x] profile
      - [x] show tokens
      - [x] QR bar to sent
      - [x] transaction api
      - [x] send page
      - [] notification page
      - [] withthriw page