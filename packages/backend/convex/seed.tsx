import { faker } from "@faker-js/faker";
import { CATEGORY_TYPES, ROLE_TYPES, STATUS_TYPES } from "@urban-fix/config";
import type { Id } from "./_generated/dataModel";
import { internalMutation } from "./_generated/server";

const RANDOM_COMMENTS = [
	"Is anyone looking into this?",
	"I tripped over this yesterday, please fix ASAP.",
	"Thanks for reporting this!",
	"This has been an issue for weeks.",
	"City council needs to step up.",
	"I've also noticed this problem.",
	"Dangerous for cyclists!",
	"Can we get an ETA on the repair?",
	"I called the city about this too.",
	"Glad someone finally posted this.",
	"It's getting worse every day.",
	"Avoid this area if you can.",
	"Has the status changed yet?",
	"Just voting to get this more visibility.",
	"Unacceptable condition for our neighborhood.",
	"I can help clean this up if others join.",
	"Please prioritize this one.",
	"It smells terrible around here now.",
	"The temporary fix didn't hold.",
	"Hope this gets sorted before winter.",
];

const REGIONS = [
	{ name: "Selly Oak", lat: 52.4411, lng: -1.936 },
	{ name: "University", lat: 52.4508, lng: -1.9305 },
	{ name: "City Center", lat: 52.4797, lng: -1.9027 },
];

export const seedDummyData = internalMutation({
	args: {},
	handler: async (ctx) => {
		console.log("Seeding...");
		for (const region of REGIONS) {
			const userIds: string[] = [];

			// create 10 users
			for (let i = 0; i < 10; i++) {
				const firstName = faker.person.firstName();
				const lastName = faker.person.lastName();

				const id = await ctx.db.insert("users", {
					clerkId: `dummy_clerk_${region.name.replace(/\s+/g, "_")}_${Date.now()}_${i}`,
					givenName: firstName,
					lastName: lastName,
					email: faker.internet.email({ firstName, lastName }),
					role: ROLE_TYPES[0],
				});
				userIds.push(id);
			}

			// create 50 reports
			for (let i = 0; i < 50; i++) {
				const latOffset = (Math.random() - 0.5) * 0.018;
				const lngOffset = (Math.random() - 0.5) * 0.0294;

				const locationId = await ctx.db.insert("locations", {
					latitude: region.lat + latOffset,
					longitude: region.lng + lngOffset,
					address: `${faker.location.streetAddress()}, ${region.name}, Birmingham`,
				});

				const reportUserId = userIds[
					Math.floor(Math.random() * userIds.length)
				] as Id<"users">;

				const reportId = await ctx.db.insert("reports", {
					user_id: reportUserId,
					location_id: locationId,
					title: `Issue at ${faker.location.street()}`,
					description: faker.lorem.paragraph(),
					category:
						CATEGORY_TYPES[Math.floor(Math.random() * CATEGORY_TYPES.length)],
					status: STATUS_TYPES[Math.floor(Math.random() * STATUS_TYPES.length)],
					upvote_count: Math.floor(Math.random() * 50),
					updated_at: Date.now(),
				});

				// Comment Generation
				const numComments = Math.floor(Math.random() * 6);

				const commentPromises = Array.from({ length: numComments }).map(() => {
					const commentUserId = userIds[
						Math.floor(Math.random() * userIds.length)
					] as Id<"users">;
					const randomContent =
						RANDOM_COMMENTS[Math.floor(Math.random() * RANDOM_COMMENTS.length)];

					return ctx.db.insert("comment", {
						report_id: reportId,
						user_id: commentUserId,
						content: randomContent,
					});
				});

				await Promise.all(commentPromises);
			}
		}
	},
});
