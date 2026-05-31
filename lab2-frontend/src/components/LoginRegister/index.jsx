import React, { useState } from "react";
import { Button } from "@mui/material";

const API = "https://nlszgh-8081.csb.app";

function LoginRegister({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);

  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [formData, setFormData] = useState({
    login_name: "",
    password: "",
    confirm_password: "",
    first_name: "",
    last_name: "",
    location: "",
    description: "",
    occupation: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleLogin = async () => {
    if (!formData.login_name || !formData.password) {
      setErrorMsg("Bạn chưa nhập đủ thông tin");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API}/admin/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          login_name: formData.login_name,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErrorMsg(data.message || "Đăng nhập thất bại");
        return;
      }

      onLogin(data);
    } catch (err) {
      setErrorMsg("Không thể kết nối tới server");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (
      !formData.login_name ||
      !formData.password ||
      !formData.first_name ||
      !formData.last_name
    ) {
      setErrorMsg("Bạn chưa nhập đủ thông tin");
      return;
    }

    if (formData.password !== formData.confirm_password) {
      setErrorMsg("Mật khẩu xác nhận không khớp");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API}/user`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          login_name: formData.login_name,
          password: formData.password,
          first_name: formData.first_name,
          last_name: formData.last_name,
          location: formData.location,
          description: formData.description,
          occupation: formData.occupation,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErrorMsg(data.message || "Đăng ký thất bại");
        return;
      }

      setSuccessMsg("Đăng ký thành công");

      setIsRegister(false);

      setFormData({
        login_name: "",
        password: "",
        confirm_password: "",
        first_name: "",
        last_name: "",
        location: "",
        description: "",
        occupation: "",
      });
    } catch (err) {
      setErrorMsg("Không thể kết nối tới server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "#f3f3f3",
        padding: "20px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "420px",
          background: "white",
          padding: "30px",
          borderRadius: "8px",
          border: "1px solid #ddd",
        }}
      >
        <h2 style={{ marginBottom: "20px" }}>
          {isRegister ? "Đăng ký tài khoản" : "Đăng nhập"}
        </h2>

        <input
          type="text"
          name="login_name"
          placeholder="Tên đăng nhập"
          value={formData.login_name}
          onChange={handleChange}
          style={inputStyle}
        />

        <input
          type="password"
          name="password"
          placeholder="Mật khẩu"
          value={formData.password}
          onChange={handleChange}
          style={inputStyle}
        />

        {isRegister && (
          <>
            <input
              type="password"
              name="confirm_password"
              placeholder="Xác nhận mật khẩu"
              value={formData.confirm_password}
              onChange={handleChange}
              style={inputStyle}
            />

            <input
              type="text"
              name="first_name"
              placeholder="Họ"
              value={formData.first_name}
              onChange={handleChange}
              style={inputStyle}
            />

            <input
              type="text"
              name="last_name"
              placeholder="Tên"
              value={formData.last_name}
              onChange={handleChange}
              style={inputStyle}
            />

            <input
              type="text"
              name="location"
              placeholder="Địa chỉ"
              value={formData.location}
              onChange={handleChange}
              style={inputStyle}
            />

            <input
              type="text"
              name="occupation"
              placeholder="Nghề nghiệp"
              value={formData.occupation}
              onChange={handleChange}
              style={inputStyle}
            />

            <textarea
              name="description"
              placeholder="Mô tả"
              value={formData.description}
              onChange={handleChange}
              style={{
                ...inputStyle,
                height: "80px",
                resize: "none",
              }}
            />
          </>
        )}

        <Button
          variant="contained"
          fullWidth
          disabled={loading}
          onClick={isRegister ? handleRegister : handleLogin}
          style={{
            marginTop: "15px",
            height: "42px",
          }}
        >
          {isRegister ? "Đăng ký" : "Đăng nhập"}
        </Button>

        <div
          style={{
            marginTop: "18px",
            textAlign: "center",
            fontSize: "14px",
          }}
        >
          {isRegister ? (
            <>
              Đã có tài khoản?{" "}
              <span
                onClick={() => {
                  setIsRegister(false);
                  setErrorMsg("");
                }}
                style={linkStyle}
              >
                Đăng nhập
              </span>
            </>
          ) : (
            <>
              Chưa có tài khoản?{" "}
              <span
                onClick={() => {
                  setIsRegister(true);
                  setErrorMsg("");
                }}
                style={linkStyle}
              >
                Đăng ký
              </span>
            </>
          )}
        </div>

        {errorMsg && (
          <p
            style={{
              color: "red",
              marginTop: "15px",
              textAlign: "center",
            }}
          >
            {errorMsg}
          </p>
        )}

        {successMsg && (
          <p
            style={{
              color: "green",
              marginTop: "15px",
              textAlign: "center",
            }}
          >
            {successMsg}
          </p>
        )}
      </div>
    </div>
  );
}

const inputStyle = {
  width: "100%",
  padding: "12px",
  marginBottom: "12px",
  border: "1px solid #ccc",
  borderRadius: "6px",
  fontSize: "14px",
  boxSizing: "border-box",
};

const linkStyle = {
  color: "#1976d2",
  cursor: "pointer",
  fontWeight: "bold",
};

export default LoginRegister;
