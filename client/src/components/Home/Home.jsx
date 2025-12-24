import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { useLocation } from "react-router-dom";
import { Container, Grow, Grid, Paper } from "@mui/material";
import { getPosts } from "../../features/posts/postsSlice";
import Posts from "../Posts/Posts";
import Form from "../Form/Form";
import Pagination from "../Pagination/Pagination";

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

const Home = () => {
  const query = useQuery();
  const page = Number(query.get("page")) || 1;
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(getPosts(page));
  }, [dispatch, page]);

  return (
    <Grow in>
      <Container maxWidth="xl">
        <Grid
          container
          justifyContent="space-between"
          alignItems="stretch"
          spacing={3}
        >
          {/* === Posts Section === */}
          <Grid item xs={12} sm={7} md={9}>
            <Posts />
          </Grid>

          {/* === Sidebar: Form + Pagination === */}
          <Grid item xs={12} sm={5} md={3}>
            <Form />
            <Paper
              elevation={6}
              sx={{
                marginTop: 2,
                padding: 2,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <Pagination page={page} />
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </Grow>
  );
};

export default Home;
