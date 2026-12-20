import { useEffect, useRef, useState, useCallback } from "react";
import PropTypes from "prop-types";
import { Box, Typography, IconButton } from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import EastIcon from "@mui/icons-material/East";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import ExtensionIcon from "@mui/icons-material/Extension";

// Procedural sunset landscape themes matching the user screenshot aesthetic
const SCENERY_THEMES = [
  {
    skyTop: "#ea580c",
    skyMid: "#f97316",
    skyBottom: "#fed7aa",
    sunColor: "rgba(255, 245, 215, 0.95)",
    sunGlow: "rgba(251, 146, 60, 0.45)",
    midMountain: "#4c1d45",
    frontMountain: "#1c1427",
    sunX: 0.68,
    sunY: 0.38,
  },
  {
    skyTop: "#c026d3",
    skyMid: "#ec4899",
    skyBottom: "#fbcfe8",
    sunColor: "rgba(255, 250, 230, 0.95)",
    sunGlow: "rgba(236, 72, 153, 0.4)",
    midMountain: "#3b1732",
    frontMountain: "#1a1024",
    sunX: 0.35,
    sunY: 0.35,
  },
  {
    skyTop: "#1e3a8a",
    skyMid: "#6366f1",
    skyBottom: "#f472b6",
    sunColor: "rgba(254, 215, 170, 0.95)",
    sunGlow: "rgba(168, 85, 247, 0.4)",
    midMountain: "#2e1065",
    frontMountain: "#0f172a",
    sunX: 0.6,
    sunY: 0.4,
  },
  {
    skyTop: "#0f766e",
    skyMid: "#06b6d4",
    skyBottom: "#ccfbf1",
    sunColor: "rgba(255, 255, 255, 0.95)",
    sunGlow: "rgba(45, 212, 191, 0.4)",
    midMountain: "#134e4a",
    frontMountain: "#042f2e",
    sunX: 0.72,
    sunY: 0.36,
  },
];

// Draw jigsaw puzzle path with outward rounded tabs on all 4 sides (matching screenshot)
function drawPuzzlePath(ctx, x, y, size = 42, r = 7.5) {
  ctx.beginPath();
  ctx.moveTo(x, y);

  // Top edge (tab pointing up)
  ctx.lineTo(x + (size - 2 * r) / 2, y);
  ctx.arc(x + size / 2, y, r, Math.PI, 0, true);
  ctx.lineTo(x + size, y);

  // Right edge (tab pointing right)
  ctx.lineTo(x + size, y + (size - 2 * r) / 2);
  ctx.arc(x + size, y + size / 2, r, -Math.PI / 2, Math.PI / 2, false);
  ctx.lineTo(x + size, y + size);

  // Bottom edge (tab pointing down)
  ctx.lineTo(x + (size + 2 * r) / 2, y + size);
  ctx.arc(x + size / 2, y + size, r, 0, Math.PI, false);
  ctx.lineTo(x, y + size);

  // Left edge (tab pointing left)
  ctx.lineTo(x, y + (size + 2 * r) / 2);
  ctx.arc(x, y + size / 2, r, Math.PI / 2, -Math.PI / 2, false);
  ctx.lineTo(x, y);

  ctx.closePath();
}

// Draw procedural sunset mountain landscape
function drawLandscape(ctx, width, height, themeIndex) {
  const theme = SCENERY_THEMES[themeIndex % SCENERY_THEMES.length];

  // 1. Sky Gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
  skyGrad.addColorStop(0, theme.skyTop);
  skyGrad.addColorStop(0.48, theme.skyMid);
  skyGrad.addColorStop(1, theme.skyBottom);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);

  // 2. Sun & Glow
  const sunX = width * theme.sunX;
  const sunY = height * theme.sunY;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 65);
  sunGlow.addColorStop(0, theme.sunColor);
  sunGlow.addColorStop(0.35, theme.sunGlow);
  sunGlow.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 65, 0, Math.PI * 2);
  ctx.fill();

  // 3. Midground Mountains
  ctx.fillStyle = theme.midMountain;
  ctx.beginPath();
  ctx.moveTo(0, height);
  ctx.lineTo(0, height * 0.7);
  ctx.lineTo(width * 0.28, height * 0.45);
  ctx.lineTo(width * 0.6, height * 0.56);
  ctx.lineTo(width * 0.86, height * 0.38);
  ctx.lineTo(width, height * 0.5);
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();

  // 4. Foreground Sharp Angular Mountains
  ctx.fillStyle = theme.frontMountain;
  ctx.beginPath();
  ctx.moveTo(0, height);
  ctx.lineTo(0, height * 0.8);
  ctx.lineTo(width * 0.32, height * 0.52);
  ctx.lineTo(width * 0.58, height * 0.76);
  ctx.lineTo(width * 0.82, height * 0.46);
  ctx.lineTo(width, height * 0.65);
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();
}

const PIECE_SIZE = 42;
const TAB_RADIUS = 7.5;
const CANVAS_HEIGHT = 160;
const THUMB_SIZE = 40;
const TOLERANCE = 6; // ±6px match threshold

const CaptchaComponent = ({ formRef, setValue, register, error }) => {
  const containerRef = useRef(null);
  const bgCanvasRef = useRef(null);
  const pieceCanvasRef = useRef(null);
  const trackRef = useRef(null);

  const [themeIndex, setThemeIndex] = useState(0);
  const [targetSlot, setTargetSlot] = useState({ x: 0, y: 0 });
  const [sliderLeft, setSliderLeft] = useState(0);
  const [maxTrackX, setMaxTrackX] = useState(100);
  const [canvasWidth, setCanvasWidth] = useState(360);
  const [isDragging, setIsDragging] = useState(false);
  const [status, setStatus] = useState("idle"); // 'idle' | 'dragging' | 'success' | 'error'

  const dragStartXRef = useRef(0);
  const sliderStartLeftRef = useRef(0);
  const statusRef = useRef(status);
  statusRef.current = status;

  // Initialize and register captcha field
  useEffect(() => {
    if (register) {
      register("captcha");
    }
  }, [register]);

  // Generate random target slot coordinates
  const pickTargetSlot = useCallback((width) => {
    const minX = Math.round(width * 0.48);
    const maxX = Math.round(width * 0.82);
    const x = Math.floor(Math.random() * (maxX - minX + 1)) + minX;

    const minY = 25;
    const maxY = CANVAS_HEIGHT - PIECE_SIZE - 25;
    const y = Math.floor(Math.random() * (maxY - minY + 1)) + minY;

    return { x, y };
  }, []);

  // Render puzzle background and piece
  const renderPuzzle = useCallback(
    (slot, width, theme) => {
      const bgCanvas = bgCanvasRef.current;
      const pieceCanvas = pieceCanvasRef.current;
      if (!bgCanvas || !pieceCanvas || width <= 0) return;

      bgCanvas.width = width;
      bgCanvas.height = CANVAS_HEIGHT;

      const bgCtx = bgCanvas.getContext("2d");
      const pieceCtx = pieceCanvas.getContext("2d");

      // 1. Draw landscape on background canvas
      drawLandscape(bgCtx, width, CANVAS_HEIGHT, theme);

      // 2. Extract clipped piece before drawing the dark cutout slot
      const pieceBoxSize = PIECE_SIZE + 2 * TAB_RADIUS + 8;
      pieceCanvas.width = pieceBoxSize;
      pieceCanvas.height = pieceBoxSize;

      const offsetX = TAB_RADIUS + 4;
      const offsetY = TAB_RADIUS + 4;

      pieceCtx.clearRect(0, 0, pieceBoxSize, pieceBoxSize);

      // Clip piece to puzzle path
      pieceCtx.save();
      drawPuzzlePath(pieceCtx, offsetX, offsetY, PIECE_SIZE, TAB_RADIUS);
      pieceCtx.clip();
      // Draw matching region from background
      pieceCtx.drawImage(bgCanvas, -slot.x + offsetX, -slot.y + offsetY);
      pieceCtx.restore();

      // Solid white stroke outline on the piece
      pieceCtx.save();
      drawPuzzlePath(pieceCtx, offsetX, offsetY, PIECE_SIZE, TAB_RADIUS);
      pieceCtx.strokeStyle = "#FFFFFF";
      pieceCtx.lineWidth = 2.5;
      pieceCtx.shadowColor = "rgba(0, 0, 0, 0.45)";
      pieceCtx.shadowBlur = 4;
      pieceCtx.stroke();
      pieceCtx.restore();

      // 3. Draw cutout slot on the background canvas (dark fill with dashed white border)
      bgCtx.save();
      drawPuzzlePath(bgCtx, slot.x, slot.y, PIECE_SIZE, TAB_RADIUS);
      bgCtx.fillStyle = "rgba(15, 23, 42, 0.72)";
      bgCtx.fill();
      bgCtx.strokeStyle = "rgba(255, 255, 255, 0.95)";
      bgCtx.lineWidth = 2;
      bgCtx.setLineDash([4, 4]);
      bgCtx.stroke();
      bgCtx.restore();
    },
    []
  );

  // Measure container width and initialize puzzle
  const resetPuzzle = useCallback(() => {
    if (!containerRef.current) return;
    const width = containerRef.current.clientWidth || 360;
    setCanvasWidth(width);

    const slot = pickTargetSlot(width);
    setTargetSlot(slot);
    setSliderLeft(0);
    setStatus("idle");

    if (trackRef.current) {
      const maxTrack = trackRef.current.clientWidth - THUMB_SIZE - 4;
      setMaxTrackX(Math.max(maxTrack, 10));
    }

    setThemeIndex((prev) => {
      const nextTheme = prev + 1;
      setTimeout(() => renderPuzzle(slot, width, nextTheme), 10);
      return nextTheme;
    });

    if (setValue) {
      setValue("captcha", "");
    }
    if (formRef?.current) {
      formRef.current.captcha = "";
      formRef.current.isVerified = false;
    }
  }, [pickTargetSlot, renderPuzzle, setValue, formRef]);

  // Expose reset to formRef
  useEffect(() => {
    if (formRef?.current) {
      formRef.current.resetCaptcha = resetPuzzle;
      formRef.current.fetchCaptcha = resetPuzzle;
    }
  }, [formRef, resetPuzzle]);

  // Initialize on mount and on resize
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        const width = containerRef.current.clientWidth || 360;
        setCanvasWidth(width);
        if (trackRef.current) {
          const maxTrack = trackRef.current.clientWidth - THUMB_SIZE - 4;
          setMaxTrackX(Math.max(maxTrack, 10));
        }
      }
    };

    resetPuzzle();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [resetPuzzle]);

  // Compute piece horizontal position from slider position
  const maxPieceX = Math.max(canvasWidth - PIECE_SIZE - TAB_RADIUS - 4, 1);
  const currentPieceX = maxTrackX > 0 ? (sliderLeft / maxTrackX) * maxPieceX : 0;

  // Pointer drag start (mouse or touch)
  const handleDragStart = (e) => {
    if (statusRef.current === "success") return;

    e.preventDefault();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    dragStartXRef.current = clientX;
    sliderStartLeftRef.current = sliderLeft;

    setIsDragging(true);
    setStatus("dragging");
  };

  // Pointer dragging and release handlers
  useEffect(() => {
    if (!isDragging) return;

    const handlePointerMove = (e) => {
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const deltaX = clientX - dragStartXRef.current;
      const newLeft = Math.max(0, Math.min(maxTrackX, sliderStartLeftRef.current + deltaX));
      setSliderLeft(newLeft);
    };

    const handlePointerUp = () => {
      setIsDragging(false);

      // Evaluate match with tolerance
      const pieceX = maxTrackX > 0 ? (sliderLeft / maxTrackX) * maxPieceX : 0;
      const diff = Math.abs(pieceX - targetSlot.x);

      if (diff <= TOLERANCE) {
        // MATCH SUCCESS!
        setStatus("success");
        // Snap piece exactly to slot
        const snappedLeft = (targetSlot.x / maxPieceX) * maxTrackX;
        setSliderLeft(snappedLeft);

        if (setValue) {
          setValue("captcha", "VALIDATED", { shouldValidate: true });
        }
        if (formRef?.current) {
          formRef.current.captcha = "VALIDATED";
          formRef.current.isVerified = true;
        }
      } else {
        // FAILED MATCH
        setStatus("error");
        setTimeout(() => {
          setSliderLeft(0);
          setStatus("idle");
          // Re-roll target slot on failure to prevent brute forcing
          if (containerRef.current) {
            const width = containerRef.current.clientWidth || 360;
            const slot = pickTargetSlot(width);
            setTargetSlot(slot);
            renderPuzzle(slot, width, themeIndex);
          }
        }, 500);
      }
    };

    window.addEventListener("mousemove", handlePointerMove);
    window.addEventListener("mouseup", handlePointerUp);
    window.addEventListener("touchmove", handlePointerMove, { passive: false });
    window.addEventListener("touchend", handlePointerUp);

    return () => {
      window.removeEventListener("mousemove", handlePointerMove);
      window.removeEventListener("mouseup", handlePointerUp);
      window.removeEventListener("touchmove", handlePointerMove);
      window.removeEventListener("touchend", handlePointerUp);
    };
  }, [isDragging, sliderLeft, maxTrackX, maxPieceX, targetSlot.x, setValue, formRef, pickTargetSlot, renderPuzzle, themeIndex]);

  const pieceBoxOffset = TAB_RADIUS + 4;

  return (
    <Box ref={containerRef} sx={{ width: "100%", userSelect: "none" }}>
      {/* 1. Header Row (matching screenshot) */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 0.5,
          mb: 1,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center" }}>
          <ExtensionIcon sx={{ color: "#E11D48", fontSize: 20, mr: 0.75 }} />
          <Typography
            sx={{
              color: "#0284C7",
              fontWeight: 600,
              fontSize: "0.92rem",
              lineHeight: 1,
            }}
          >
            Verify you are human{" "}
            <Box component="span" sx={{ color: "#EF4444" }}>
              *
            </Box>
          </Typography>
        </Box>

        <Typography
          sx={{
            color: "#0284C7",
            fontSize: "0.82rem",
            fontWeight: 400,
          }}
        >
          Drag slider to match
        </Typography>
      </Box>

      {/* 2. Puzzle Image Box */}
      <Box
        sx={{
          position: "relative",
          width: "100%",
          height: CANVAS_HEIGHT,
          borderRadius: "16px",
          overflow: "hidden",
          boxShadow: "0 4px 14px rgba(0, 0, 0, 0.12)",
          backgroundColor: "#1e293b",
        }}
      >
        {/* Background Canvas (Scenery + Cutout Slot) */}
        <canvas
          ref={bgCanvasRef}
          style={{
            display: "block",
            width: "100%",
            height: "100%",
          }}
        />

        {/* Movable Puzzle Piece Canvas */}
        <canvas
          ref={pieceCanvasRef}
          style={{
            position: "absolute",
            top: targetSlot.y - pieceBoxOffset,
            left: currentPieceX - pieceBoxOffset,
            pointerEvents: "none",
            transition: status === "dragging" ? "none" : "left 0.25s ease",
            zIndex: 10,
          }}
        />

        {/* Circular Refresh Button (Top Right) */}
        <IconButton
          size="small"
          onClick={resetPuzzle}
          title="Refresh puzzle"
          sx={{
            position: "absolute",
            top: 10,
            right: 10,
            backgroundColor: "rgba(0, 0, 0, 0.45)",
            color: "#FFFFFF",
            width: { xs: 36, sm: 32 },
            height: { xs: 36, sm: 32 },
            zIndex: 20,
            "&:hover": {
              backgroundColor: "rgba(0, 0, 0, 0.7)",
            },
          }}
        >
          <RefreshIcon sx={{ fontSize: 18 }} />
        </IconButton>
      </Box>

      {/* 3. Slider Drag Bar (matching screenshot) */}
      <Box
        ref={trackRef}
        onMouseDown={handleDragStart}
        onTouchStart={handleDragStart}
        sx={{
          position: "relative",
          width: "100%",
          height: 44,
          borderRadius: "22px",
          backgroundColor: status === "success" ? "#ECFDF5" : "#F8FAFC",
          border: `1px solid ${
            status === "success"
              ? "#A7F3D0"
              : status === "error"
              ? "#FECACA"
              : "#E2E8F0"
          }`,
          boxShadow: "inset 0 1px 3px rgba(0, 0, 0, 0.04)",
          overflow: "hidden",
          mt: 1.5,
          cursor: status === "success" ? "default" : isDragging ? "grabbing" : "grab",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* Active Progress Fill */}
        <Box
          sx={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: sliderLeft + THUMB_SIZE / 2,
            backgroundColor: status === "success" ? "#10B98124" : "#E11D4818",
            transition: status === "dragging" ? "none" : "width 0.25s ease",
          }}
        />

        {/* Center Prompt Text */}
        <Typography
          sx={{
            color:
              status === "success"
                ? "#059669"
                : status === "error"
                ? "#DC2626"
                : "#334155",
            fontSize: "0.85rem",
            fontWeight: 600,
            zIndex: 1,
            pointerEvents: "none",
            pl: status === "success" ? 0 : 4,
          }}
        >
          {status === "success"
            ? "Verified successfully!"
            : status === "error"
            ? "Try again"
            : "Drag slider to complete puzzle"}
        </Typography>

        {/* Circular Slider Thumb */}
        <Box
          sx={{
            position: "absolute",
            left: sliderLeft + 2,
            top: 2,
            width: THUMB_SIZE,
            height: THUMB_SIZE,
            borderRadius: "50%",
            backgroundColor:
              status === "success"
                ? "#10B981"
                : status === "error"
                ? "#EF4444"
                : "#E11D48",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow:
              status === "success"
                ? "0 2px 8px rgba(16, 185, 129, 0.4)"
                : "0 2px 8px rgba(225, 29, 72, 0.35)",
            zIndex: 2,
            transition: status === "dragging" ? "none" : "all 0.25s ease",
            "&:hover": {
              backgroundColor: status === "success" ? "#059669" : "#BE123C",
            },
          }}
        >
          {status === "success" ? (
            <CheckIcon sx={{ color: "#FFFFFF", fontSize: 22 }} />
          ) : status === "error" ? (
            <CloseIcon sx={{ color: "#FFFFFF", fontSize: 20 }} />
          ) : (
            <EastIcon sx={{ color: "#FFFFFF", fontSize: 20 }} />
          )}
        </Box>
      </Box>

      {/* Validation Error Message */}
      {error && (
        <Typography
          variant="caption"
          sx={{
            color: "#EF4444",
            fontSize: "0.75rem",
            mt: 0.5,
            display: "block",
            pl: 1,
          }}
        >
          {error?.message || "Please complete the puzzle verification"}
        </Typography>
      )}
    </Box>
  );
};

CaptchaComponent.propTypes = {
  formRef: PropTypes.object,
  setValue: PropTypes.func,
  register: PropTypes.func,
  error: PropTypes.object,
};

export default CaptchaComponent;
