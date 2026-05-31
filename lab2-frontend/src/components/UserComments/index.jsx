import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";

import {
  Typography,
  Card,
  CardMedia,
  CardContent,
  Divider,
} from "@mui/material";

const API = "https://nlszgh-8081.csb.app";

function UserComments() {
  const { userId } = useParams();

  const [comments, setComments] = useState([]);

  useEffect(() => {
    fetchModel(`/commentsOfUser/${userId}`)
      .then((data) => {
        setComments(data);
      })
      .catch((err) => {
        console.log(err);
      });
  }, [userId]);

  return (
    <div style={{ padding: "20px" }}>
      <Typography variant="h5" style={{ marginBottom: "20px" }}>
        User Comments
      </Typography>

      {comments.map((item) => (
        <Card
          key={item._id}
          style={{
            marginBottom: "20px",
            border: "1px solid #ddd",
          }}
        >
          <Link to={`/photos/${userId}/${item.photo._id}`}>
            <CardMedia
              component="img"
              image={`${API}/images/${item.photo.file_name}`}
              alt="photo"
              style={{
                maxHeight: "250px",
                objectFit: "contain",
                background: "#f5f5f5",
              }}
            />
          </Link>

          <CardContent>
            {/* Nội dung comment */}
            <Typography
              style={{
                marginBottom: "10px",
              }}
            >
              {item.comment}
            </Typography>

            {/* Thời gian comment */}
            <Typography variant="caption" color="textSecondary">
              Commented at: {new Date(item.date_time).toLocaleString()}
            </Typography>

            <Divider style={{ margin: "12px 0" }} />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default UserComments;
