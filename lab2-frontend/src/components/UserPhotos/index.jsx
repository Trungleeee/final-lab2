import React, { useEffect, useState, useContext } from "react";
import {
  Card,
  CardMedia,
  CardContent,
  Typography,
  Divider,
  Button,
  TextField,
  Box,
} from "@mui/material";

import { Link, useParams, useNavigate } from "react-router-dom";

import fetchModel from "../../lib/fetchModelData";
import { AdvancedFeaturesContext } from "../../AdvancedFeaturesContext";

import "./styles.css";

const SERVER_URL = "https://nlszgh-8081.csb.app";

function UserPhotos({ onCommentAdded }) {
  const { userId, photoId } = useParams();
  const navigate = useNavigate();

  const { advancedFeaturesEnabled } = useContext(AdvancedFeaturesContext);

  const [photos, setPhotos] = useState([]);
  const [loadingPhotos, setLoadingPhotos] = useState(true);
  const [commentInput, setCommentInput] = useState({});

  useEffect(() => {
    loadUserPhotos();
  }, [userId]);

  const loadUserPhotos = async () => {
    try {
      setLoadingPhotos(true);

      const data = await fetchModel(`/photosOfUser/${userId}`);

      setPhotos(data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoadingPhotos(false);
    }
  };

  const formatTime = (time) => {
    return new Date(time).toLocaleString();
  };

  const handleCommentChange = (photoId, value) => {
    setCommentInput({
      ...commentInput,
      [photoId]: value,
    });
  };

  const submitComment = async (photoId) => {
    const text = commentInput[photoId];

    if (!text || text.trim() === "") {
      return;
    }

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(`${SERVER_URL}/commentsOfPhoto/${photoId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          comment: text,
        }),
      });

      if (response.ok) {
        setCommentInput({
          ...commentInput,
          [photoId]: "",
        });

        loadUserPhotos();

        if (onCommentAdded) {
          onCommentAdded();
        }
      }
    } catch (err) {
      console.log(err);
    }
  };

  if (loadingPhotos) {
    return <Typography sx={{ padding: 2 }}>Loading...</Typography>;
  }

  if (photos.length === 0) {
    return <Typography sx={{ padding: 2 }}>No photos available.</Typography>;
  }

  // slideshow mode
  if (advancedFeaturesEnabled) {
    let current = 0;

    if (photoId) {
      const foundIndex = photos.findIndex((p) => p._id === photoId);

      if (foundIndex !== -1) {
        current = foundIndex;
      }
    }

    const currentPhoto = photos[current];

    return (
      <Box sx={{ padding: 2 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            mb: 2,
          }}
        >
          <Button
            variant="contained"
            disabled={current === 0}
            onClick={() =>
              navigate(`/photos/${userId}/${photos[current - 1]._id}`)
            }
          >
            Previous
          </Button>

          <Button
            variant="contained"
            disabled={current === photos.length - 1}
            onClick={() =>
              navigate(`/photos/${userId}/${photos[current + 1]._id}`)
            }
          >
            Next
          </Button>
        </Box>
        <Card sx={{ marginBottom: 4 }}>
          <CardMedia
            component="img"
            image={`${SERVER_URL}/images/${currentPhoto.file_name}`}
            alt="photo"
            sx={{
              maxHeight: 600,
              objectFit: "contain",
              backgroundColor: "#f5f5f5",
            }}
          />

          <CardContent>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ marginBottom: 2 }}
            >
              Uploaded: {formatTime(currentPhoto.date_time)}
            </Typography>

            <Typography variant="h6">User Comments</Typography>

            <Divider sx={{ marginY: 2 }} />

            {currentPhoto.comments.length === 0 ? (
              <Typography color="text.secondary">No comments yet.</Typography>
            ) : (
              currentPhoto.comments.map((item) => (
                <Box
                  key={item._id}
                  sx={{
                    marginBottom: 2,
                    paddingBottom: 2,
                    borderBottom: "1px solid #ddd",
                  }}
                >
                  <Typography variant="subtitle2">
                    <Link
                      to={`/users/${item.user._id}`}
                      style={{
                        textDecoration: "none",
                        color: "#1976d2",
                      }}
                    >
                      {item.user.first_name} {item.user.last_name}
                    </Link>
                  </Typography>

                  <Typography variant="caption" color="text.secondary">
                    {formatTime(item.date_time)}
                  </Typography>

                  <Typography sx={{ marginTop: 1 }}>{item.comment}</Typography>
                </Box>
              ))
            )}

            <Box
              sx={{
                display: "flex",
                gap: 1,
                marginTop: 2,
              }}
            >
              <TextField
                fullWidth
                size="small"
                placeholder="Write a comment..."
                value={commentInput[currentPhoto._id] || ""}
                onChange={(e) =>
                  handleCommentChange(currentPhoto._id, e.target.value)
                }
              />

              <Button
                variant="contained"
                onClick={() => submitComment(currentPhoto._id)}
              >
                Post
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Box>
    );
  }

  // normal mode
  return (
    <Box sx={{ padding: 2 }}>
      {photos.map((photo) => (
        <Card key={photo._id} sx={{ marginBottom: 5 }}>
          <CardMedia
            component="img"
            image={`${SERVER_URL}/images/${photo.file_name}`}
            alt="photo"
            sx={{
              maxHeight: 500,
              objectFit: "contain",
              backgroundColor: "#fafafa",
            }}
          />

          <CardContent>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ marginBottom: 2 }}
            >
              {formatTime(photo.date_time)}
            </Typography>

            <Typography variant="h6">Comments</Typography>

            <Divider sx={{ marginY: 2 }} />

            {photo.comments.length === 0 ? (
              <Typography color="text.secondary">No comments.</Typography>
            ) : (
              photo.comments.map((item) => (
                <Box
                  key={item._id}
                  sx={{
                    marginBottom: 2,
                  }}
                >
                  <Typography variant="subtitle2">
                    <Link
                      to={`/users/${item.user._id}`}
                      style={{
                        textDecoration: "none",
                      }}
                    >
                      {item.user.first_name} {item.user.last_name}
                    </Link>
                  </Typography>

                  <Typography variant="caption" color="text.secondary">
                    {formatTime(item.date_time)}
                  </Typography>

                  <Typography sx={{ marginTop: 1 }}>{item.comment}</Typography>

                  <Divider sx={{ marginTop: 2 }} />
                </Box>
              ))
            )}

            <Box
              sx={{
                display: "flex",
                gap: 1,
                marginTop: 2,
              }}
            >
              <TextField
                size="small"
                fullWidth
                placeholder="Add comment..."
                value={commentInput[photo._id] || ""}
                onChange={(e) => handleCommentChange(photo._id, e.target.value)}
              />

              <Button
                variant="contained"
                onClick={() => submitComment(photo._id)}
              >
                Send
              </Button>
            </Box>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
}

export default UserPhotos;
