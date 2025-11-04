import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import styled from "styled-components";
import useAuth from "../../hooks/useAuth.js";

const Nav = styled.nav`
  background: linear-gradient(90deg, #74b9ff, #a29bfe);
  padding: 0.8rem 1.2rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: white;
  font-weight: 600;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
`;

const Logo = styled.div`
  font-size: 1.4rem;
  font-weight: 700;
  cursor: pointer;
`;

const Menu = styled.div`
  display: flex;
  gap: 1rem;
  align-items: center;
`;

const StyledLink = styled(NavLink)`
  color: white;
  text-decoration: none;
  padding: 0.4rem 0.8rem;
  border-radius: 6px;

  &.active {
    background-color: #0984e3;
  }

  &:hover {
    background-color: #0984e3;
  }
`;

const Button = styled.button`
  background: transparent;
  border: 1px solid white;
  padding: 0.3rem 0.8rem;
  border-radius: 6px;
  color: white;
  cursor: pointer;
  font-weight: 600;

  &:hover {
    background-color: white;
    color: #0984e3;
  }
`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <Nav role="navigation" aria-label="Main Navigation">
      <Logo onClick={() => navigate("/dashboard")} tabIndex={0} role="button" aria-label="Go to dashboard">
        ML Training
      </Logo>
      <Menu>
        {user ? (
          <>
            <StyledLink to="/dashboard">Dashboard</StyledLink>
            <StyledLink to="/dataset/upload">Upload Dataset</StyledLink>
            <StyledLink to="/dataset/explorer">Datasets</StyledLink>
            <StyledLink to="/model-selection">Models</StyledLink>
            <StyledLink to="/results-analysis">Results</StyledLink>
            {(user.role === "Admin" || user.role === "SuperAdmin") && (
              <StyledLink to="/admin">Admin Panel</StyledLink>
            )}
            <Button onClick={handleLogout} aria-label="Logout">
              Logout
            </Button>
          </>
        ) : (
          <>
            <StyledLink to="/login">Login</StyledLink>
            <StyledLink to="/signup">Sign Up</StyledLink>
          </>
        )}
      </Menu>
    </Nav>
  );
}
