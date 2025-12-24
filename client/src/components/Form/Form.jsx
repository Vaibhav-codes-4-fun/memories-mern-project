import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { TextField, Button, Typography, Paper } from "@mui/material";
import { useForm } from "react-hook-form";
import { createPost, updatePost } from "../../features/posts/postsSlice";
import { useNavigate } from "react-router-dom";

const Form = ({
  currentId: propCurrentId = null,
  setCurrentId: setPropCurrentId,
}) => {
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm();

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user } = useSelector((state) => state.auth);
  const { posts } = useSelector((state) => state.posts);

  const [file, setFile] = useState(null);
  const [currentId, setCurrentId] = useState(propCurrentId);

  // Get the post to edit
  const post = currentId ? posts.find((p) => p._id === currentId) : null;

  useEffect(() => {
    if (post) {
      setValue("title", post.title || "");
      setValue("message", post.message || "");
      setValue("tags", Array.isArray(post.tags) ? post.tags.join(", ") : "");
    } else {
      reset();
    }
  }, [post, setValue, reset]);

  const onSubmit = (data) => {
    const tags = data.tags
      ? data.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean)
      : [];

    const formData = new FormData();
    formData.append("title", data.title);
    formData.append("message", data.message);
    formData.append("tags", tags);
    if (file) formData.append("selectedFile", file);

    if (currentId) {
      dispatch(updatePost({ id: currentId, post: formData }));
    } else {
      dispatch(createPost(formData));
    }

    clear();
    navigate("/");
  };

  const clear = () => {
    reset();
    setFile(null);
    setCurrentId(null);
    if (setPropCurrentId) setPropCurrentId(null);
  };

  if (!user) {
    return (
      <Paper sx={{ padding: 2 }}>
        <Typography variant="h6" align="center">
          Please sign in to create or like memories.
        </Typography>
      </Paper>
    );
  }

  return (
    <Paper sx={{ padding: 3, borderRadius: 3 }}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Typography variant="h6" gutterBottom>
          {currentId ? "Edit Memory" : "Create Memory"}
        </Typography>

        <TextField
          label="Title"
          fullWidth
          margin="normal"
          {...register("title", { required: "Title is required" })}
          error={!!errors.title}
          helperText={errors.title?.message}
        />

        <TextField
          label="Message"
          fullWidth
          multiline
          rows={4}
          margin="normal"
          {...register("message", { required: "Message is required" })}
          error={!!errors.message}
          helperText={errors.message?.message}
        />

        <TextField
          label="Tags (comma separated)"
          fullWidth
          margin="normal"
          {...register("tags")}
        />

        <Button variant="outlined" component="label" fullWidth sx={{ mt: 2 }}>
          Upload Image
          <input
            type="file"
            hidden
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
        </Button>

        <Button
          type="submit"
          variant="contained"
          color="primary"
          fullWidth
          sx={{ mt: 3 }}
        >
          {currentId ? "Update" : "Submit"}
        </Button>

        <Button onClick={clear} color="secondary" fullWidth sx={{ mt: 1 }}>
          Clear
        </Button>
      </form>
    </Paper>
  );
};

export default Form;
