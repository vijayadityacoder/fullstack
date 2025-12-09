import React from "react";
import Hero from "./components/Hero";
import HowItWorks from "./components/HowItWorks";
import Categories from "./components/Categories";
import Features from "./components/Features";
import Footer from "./components/Footer";

const LandingPage = () => {
  return (
    <>
      <Hero />
      <HowItWorks />
      <Categories />
      <Features />
      <Footer />
    </>
  );
};

export default LandingPage;
