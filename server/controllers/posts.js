import mongoose from "mongoose";
import PostMessage from "../models/postMessage.js";
import cloudinary from "cloudinary";
import streamifier from "streamifier";

// =============================
// 📜 Get All Posts (Paginated)
// =============================
export const getPosts = async (req, res) => {
  const { page = 1 } = req.query;

  try {
    const LIMIT = 8;
    const startIndex = (Number(page) - 1) * LIMIT;
    const total = await PostMessage.countDocuments({});
    const posts = await PostMessage.find()
      .sort({ _id: -1 })
      .limit(LIMIT)
      .skip(startIndex);

    res.status(200).json({
      data: posts,
      currentPage: Number(page),
      numberOfPages: Math.ceil(total / LIMIT),
    });
  } catch (error) {
    console.error("Error fetching posts:", error);
    res.status(500).json({ message: "Failed to fetch posts." });
  }
};

// =============================
// 🔍 Search Posts
// =============================
export const getPostsBySearch = async (req, res) => {
  const { searchQuery = "", tags = "" } = req.query;

  try {
    const title = new RegExp(searchQuery, "i");
    const posts = await PostMessage.find({
      $or: [{ title }, { tags: { $in: tags.split(",").map((t) => t.trim()) } }],
    });

    res.status(200).json({ data: posts });
  } catch (error) {
    console.error("Error searching posts:", error);
    res.status(500).json({ message: "Failed to search posts." });
  }
};

// =============================
// 📄 Get Single Post
// =============================
export const getPost = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id))
    return res.status(400).json({ message: "Invalid post ID." });

  try {
    const post = await PostMessage.findById(id);
    if (!post) return res.status(404).json({ message: "Post not found." });

    res.status(200).json(post);
  } catch (error) {
    console.error("Error fetching post:", error);
    res.status(500).json({ message: "Failed to fetch post." });
  }
};

// =============================
// 📝 Create Post (with optional Cloudinary upload)
// =============================
export const createPost = async (req, res) => {
  try {
    console.log("🟢 Incoming createPost request");
    console.log("📦 req.body:", req.body);
    console.log(
      "📸 req.file:",
      req.file ? req.file.originalname : "No file uploaded"
    );
    console.log("👤 req.userName:", req.userName);

    const post = req.body;

    // ✅ Fixed tag parsing
    let tags = [];
    if (Array.isArray(post.tags)) {
      tags = post.tags;
    } else if (typeof post.tags === "string") {
      tags = post.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
    }

    let selectedFile = "";

    if (req.file) {
      const streamUpload = (buffer) => {
        return new Promise((resolve, reject) => {
          const stream = cloudinary.v2.uploader.upload_stream(
            { folder: "mern_posts", resource_type: "image" },
            (error, result) => {
              if (result) resolve(result);
              else reject(error);
            }
          );
          import("streamifier").then(({ default: streamifier }) => {
            streamifier.createReadStream(buffer).pipe(stream);
          });
        });
      };

      const result = await streamUpload(req.file.buffer);
      selectedFile = result.secure_url;
    }

    const newPost = new PostMessage({
      ...post,
      tags,
      selectedFile,
      creator: req.userName || req.user?.name || "Anonymous",
      createdAt: new Date(),
    });

    await newPost.save();
    res.status(201).json(newPost);
  } catch (error) {
    console.error("❌ Error creating post:", error);
    res.status(409).json({ message: error.message });
  }
};

// =============================
// ✏️ Update Post
// =============================
export const updatePost = async (req, res) => {
  const { id } = req.params;
  const post = req.body;
  const tags = Array.isArray(post.tags)
    ? post.tags
    : JSON.parse(post.tags || "[]");
  if (!mongoose.Types.ObjectId.isValid(id))
    return res.status(400).json({ message: "Invalid post ID." });

  try {
    let selectedFile = post.selectedFile;

    if (req.file) {
      const streamUpload = (buffer) => {
        return new Promise((resolve, reject) => {
          const stream = cloudinary.v2.uploader.upload_stream(
            { folder: "mern_posts", resource_type: "image" },
            (error, result) => {
              if (result) resolve(result);
              else reject(error);
            }
          );
          streamifier.createReadStream(buffer).pipe(stream);
        });
      };

      const result = await streamUpload(req.file.buffer);
      selectedFile = result.secure_url;
    }

    const updatedPost = await PostMessage.findByIdAndUpdate(
      id,
      { ...post, selectedFile, _id: id },
      { new: true }
    );

    if (!updatedPost)
      return res.status(404).json({ message: "Post not found." });

    res.status(200).json(updatedPost);
  } catch (error) {
    console.error("❌ Error updating post:", error);
    res.status(500).json({ message: "Failed to update post." });
  }
};
// =============================
// 🗑️ Delete Post
// =============================
export const deletePost = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id))
    return res.status(400).json({ message: "Invalid post ID." });

  try {
    const deletedPost = await PostMessage.findByIdAndDelete(id);

    if (!deletedPost)
      return res.status(404).json({ message: "Post not found." });

    res.status(200).json({ message: "Post deleted successfully", id });
  } catch (error) {
    console.error("Error deleting post:", error);
    res.status(500).json({ message: "Failed to delete post." });
  }
};

// =============================
// 👍 Like / Unlike Post
// =============================
export const likePost = async (req, res) => {
  try {
    const { id } = req.params;

    if (!req.userId) {
      return res.status(401).json({ message: "Unauthenticated." });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid post ID." });
    }

    const post = await PostMessage.findById(id);
    if (!post) {
      return res.status(404).json({ message: "Post not found." });
    }

    const userId = String(req.userId);
    const hasLiked = post.likes.includes(userId);

    if (hasLiked) {
      post.likes = post.likes.filter((id) => id !== userId);
    } else {
      post.likes.push(userId);
    }

    const updatedPost = await post.save();

    console.log("✅ Like updated successfully:", updatedPost._id);
    return res.status(200).json({ data: updatedPost }); // ✅ Always return consistent format
  } catch (error) {
    console.error("❌ Error liking post:", error);
    return res.status(500).json({ message: "Failed to like post." });
  }
};

// =============================
// 💬 Comment on Post
// =============================
export const commentPost = async (req, res) => {
  const { id } = req.params;
  const { value } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id))
    return res.status(400).json({ message: "Invalid post ID." });

  try {
    const post = await PostMessage.findById(id);
    if (!post) return res.status(404).json({ message: "Post not found." });

    post.comments.push(value);
    const updatedPost = await post.save();

    res.status(200).json(updatedPost);
  } catch (error) {
    console.error("Error commenting on post:", error);
    res.status(500).json({ message: "Failed to add comment." });
  }
};
