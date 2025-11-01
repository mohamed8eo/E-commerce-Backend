# E-commerce Backend

This is a NestJS-based e-commerce backend application. It provides APIs for user authentication, product management, and shopping cart functionality.

## Technologies Used

- [NestJS](https://nestjs.com/) - A progressive Node.js framework for building efficient, reliable and scalable server-side applications.
- [Drizzle ORM](https://orm.drizzle.team/) - A TypeScript ORM for SQL databases.
- [PostgreSQL](https://www.postgresql.org/) - A powerful, open source object-relational database system.
- [JWT](https://jwt.io/) - For authentication.
- [bcrypt](https://www.npmjs.com/package/bcrypt) - For password hashing.
- [class-validator](https://www.npmjs.com/package/class-validator) - For data validation.
- [class-transformer](https://www.npmjs.com/package/class-transformer) - For transforming plain objects to class objects.

## Installation

1.  Clone the repository:
    ```bash
    git clone https://your-repository-url.git
    cd e-commerce-backend
    ```
2.  Install dependencies:
    ```bash
    npm install
    # or
    yarn install
    ```
3.  Set up your environment variables. Create a `.env` file in the root of your project and add the following:
    ```
    DATABASE_URL=your-database-url
    JWT_SECRET=your-jwt-secret
    JWT_REFRESH_SECRET=your-jwt-refresh-secret
    JWT_EXPIRES_IN=3600
    ```

## Running the app

```bash
# development
npm run start:dev

# watch mode
npm run start:dev

# production mode
npm run start:prod
```

## API Endpoints

All endpoints are prefixed with `/`.

### Authentication

-   `POST /auth/sign-up`: Register a new user.
    -   **Body**:
        ```json
        {
          "name": "string",
          "email": "string",
          "password": "string"
        }
        ```
-   `POST /auth/sign-in`: Log in a user.
    -   **Body**:
        ```json
        {
          "email": "string",
          "password": "string"
        }
        ```
-   `POST /auth/refresh`: Refresh an access token.
    -   **Body**:
        ```json
        {
          "refreshToken": "string"
        }
        ```

### Products

-   `GET /products`: Get all products. (Requires authentication)
-   `GET /products/:id`: Get a product by its ID. (Requires authentication)

### Cart

-   `GET /cart`: Get or create a cart for the current user. (Requires authentication)
-   `POST /cart/item`: Add an item to the cart. (Requires authentication)
    -   **Body**:
        ```json
        {
          "productId": "string (uuid)",
          "quantity": "number"
        }
        ```
-   `DELETE /cart/item/:id`: Delete an item from the cart. (Requires authentication)

### User

-   `GET /user/products`: Get all products created by the current user. (Requires authentication)
-   `GET /user/:id`: Get a product by its ID, created by the current user. (Requires authentication)
-   `POST /user/product`: Create a new product. (Requires authentication)
    -   **Body**:
        ```json
        {
          "name": "string",
          "description": "string",
          "price": "number"
        }
        ```
-   `PATCH /user/:id`: Update a product created by the current user. (Requires authentication)
    -   **Body**:
        ```json
        {
          "name": "string",
          "description": "string",
          "price": "number"
        }
        ```
-   `DELETE /user/:id`: Delete a product created by the current user. (Requires authentication)

## Database Schema

The database schema is defined using Drizzle ORM. The following tables are created:

-   `users`: Stores user information.
-   `products`: Stores product information.
-   `cart`: Stores cart information for each user.
-   `cartItem`: Stores the items in each cart.
-   `refresh_tokens`: Stores refresh tokens for users.

You can find the detailed schema in the `src/db/schema.ts` file and the migrations in the `drizzle` directory.
