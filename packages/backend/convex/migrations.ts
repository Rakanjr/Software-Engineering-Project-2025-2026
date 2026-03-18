import { Migrations } from "@convex-dev/migrations";
import { faker } from "@faker-js/faker";
import { components } from "./_generated/api";
import type { DataModel } from "./_generated/dataModel";

export const migrations = new Migrations<DataModel>(components.migrations);

// export const migrateUserEmails = migrations.define({
// 	table: "users",
// 	migrateOne: async (ctx, doc) => {
// 		if (doc.email) return;

// 		const firstName = doc.givenName || "User";
// 		const lastName = doc.lastName || "";

// 		const generatedEmail = faker.internet
// 			.email({
// 				firstName,
// 				lastName,
// 			})
// 			.toLowerCase();

// 		await ctx.db.patch(doc._id, {
// 			email: generatedEmail,
// 		});

// 		console.log(`Migrated user ${doc._id} with email: ${generatedEmail}`);
// 	},
// });
