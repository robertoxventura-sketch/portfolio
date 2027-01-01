import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { PadpalTestCaseStudy } from "./components/PadpalTestCaseStudy";
import { cases } from "./data/cases";
import { CaseStudy } from "./pages/CaseStudy";
import { Home } from "./pages/Home";
import { Writings } from "./pages/Writings";

function ScrollToTop() {
  const { pathname } = useLocation();
  const previous = useRef(pathname);

  useLayoutEffect(() => {
    const from = previous.current;
    previous.current = pathname;
    const sheetNav = pathname === "/case/padpal-test" || from === "/case/padpal-test";
    if (sheetNav) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return null;
}

function AppShell() {
  const { pathname } = useLocation();
  const testOpen = pathname === "/case/padpal-test";
  const [sheetMounted, setSheetMounted] = useState(testOpen);
  const testStudy = cases.find((item) => item.id === "padpal-test");

  useEffect(() => {
    if (testOpen) {
      setSheetMounted(true);
      return;
    }
    if (pathname !== "/") setSheetMounted(false);
  }, [pathname, testOpen]);

  const showHome = pathname === "/" || testOpen || (sheetMounted && pathname === "/");

  return (
    <>
      <ScrollToTop />
      {showHome ? <Home behindSheet={testOpen || sheetMounted} /> : null}
      {sheetMounted && testStudy ? (
        <PadpalTestCaseStudy
          study={testStudy}
          open={testOpen}
          onExitComplete={() => setSheetMounted(false)}
        />
      ) : null}
      <Routes>
        <Route path="/" element={null} />
        <Route path="/writings" element={<Writings />} />
        <Route path="/case/padpal-test" element={null} />
        <Route path="/case/:id" element={<CaseStudy />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
