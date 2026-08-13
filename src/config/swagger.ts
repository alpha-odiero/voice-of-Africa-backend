import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import { env } from "./env";

const apiPrefix = `/api${env.API_VERSION ? `/${env.API_VERSION}` : ""}`;

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.3",
    info: {
      title: "Voices of Africa API",
      version: "1.0.0",
      description:
        "REST API for Voices of Africa, a storytelling platform. " +
        "Authentication module. Responses follow a unified envelope: " +
        "`{ success, message, data }` on success and `{ success, message, errors }` on failure.",
    },
    servers: [{ url: apiPrefix, description: "Local server" }],
    components: {
      securitySchemes: {
        bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
      },
    },
    tags: [
      { name: "Health", description: "Service health" },
      { name: "Auth", description: "Registration, authentication and account security" },
      { name: "Users", description: "Profile, avatar and authored stories" },
      { name: "Authors", description: "Public author profiles and story lists" },
      { name: "Stories", description: "Story CRUD, publishing, likes, bookmarks, moderation" },
      { name: "Chapters", description: "Chapter CRUD and publishing" },
      { name: "Comments", description: "Comment CRUD, likes, and reports" },
      { name: "Follows", description: "Following and follower relationships" },
      { name: "Categories", description: "Category browsing and management" },
      { name: "Tags", description: "Tag browsing and management" },
      { name: "Library", description: "Reading lists and reading progress" },
      { name: "Notifications", description: "In-app notifications and preferences" },
      { name: "Feed", description: "Personal story feed" },
      { name: "Search", description: "Story and author search" },
      { name: "CMS", description: "Public CMS pages" },
      { name: "Uploads", description: "Media uploads" },
      { name: "Analytics", description: "Writer dashboard analytics" },
      { name: "Admin", description: "Moderation and platform administration" },
    ],
  },
  apis: ["src/routes/v1/*.routes.ts"],
};

export const swaggerSpec = swaggerJsdoc(options);
export { swaggerUi };
