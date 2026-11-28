# verify-app

Run the full verification suite for this project after any significant change.

Steps:
1. Run `npm test -- --runInBand` to run the Jest suite serially.
1. The suite uses Supertest and exercises all API endpoints directly. If all tests pass, the server and all endpoints are working correctly.
1. If any tests fail, fix the implementation (not the tests, unless a test is genuinely wrong) and run the tests again. Repeat until all tests pass.
1. Report the result clearly: either all tests passing and all endpoints verified, or the specific failures that still need addressing.
