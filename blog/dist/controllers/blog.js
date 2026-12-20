import { client } from "../server.js";
import { sql } from "../utils/db.js";
import TryCatch from "../utils/TryCatch.js";
import axios from "axios";
export const getAllBlogs = TryCatch(async (req, res) => {
    const { searchQuery, category } = req.query;
    let blogs;
    const key = `blogs:${searchQuery || "all"}:${category || "all"}`;
    if (client.isReady) {
        try {
            const chachedBlogs = await client.get(key);
            if (chachedBlogs) {
                res.json(JSON.parse(chachedBlogs));
                console.log("served from redis");
                return;
            }
        }
        catch (err) {
            console.error("Redis GET failed:", err);
        }
    }
    if (searchQuery && category) {
        blogs = await sql `SELECT * FROM blogs WHERE (title ILIKE ${"%" + searchQuery + "%"} OR description ILIKE ${"%" + searchQuery + "%"}) AND category = ${category} ORDER BY created_at desc`;
    }
    else if (searchQuery) {
        blogs = await sql `SELECT * FROM blogs WHERE (title ILIKE ${"%" + searchQuery + "%"} OR description ILIKE ${"%" + searchQuery + "%"}) ORDER BY created_at desc`;
    }
    else if (category) {
        blogs = await sql `SELECT * FROM blogs WHERE category = ${category} ORDER BY created_at desc`;
    }
    else {
        blogs = await sql `SELECT * FROM blogs ORDER BY created_at desc`;
    }
    if (client.isReady) {
        try {
            await client.set(key, JSON.stringify(blogs));
        }
        catch (err) {
            console.error("Redis SET failed:", err);
        }
    }
    res.json(blogs);
    console.log("Served from DB");
});
export const getSingleBlog = TryCatch(async (req, res) => {
    const blog = await sql `
        SELECT * FROM blogs
        WHERE id = ${req.params.id}
    `;
    const blogData = blog[0];
    if (!blogData) {
        res.status(404).json({
            message: "Blog not found"
        });
        return;
    }
    let authorData = null;
    try {
        const { data } = await axios.get(`${process.env.USER_SERVICE}/app/v1/user/${blogData.author}`);
        authorData = data;
    }
    catch (error) {
        console.error("Failed to fetch author profile:", error);
    }
    res.json({
        blog: blogData,
        author: authorData
    });
});
//# sourceMappingURL=blog.js.map