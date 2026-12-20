import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CacheProvider } from "@emotion/react";
import createCache from "@emotion/cache";
import { Box, CssBaseline } from "@mui/material";
import PropTypes from "prop-types";
import phoneInputStyles from "react-phone-input-2/lib/style.css?inline";
import { StorefrontDeviceContext } from "./StorefrontDeviceContext.js";

// The storefront's media queries must use the device width, independent of the admin window.
const DESKTOP_WIDTH = 1200;
const MOBILE_WIDTH = 390;

export default function StorefrontPreview({ title, mobile = false, thumbnail = false, children }) {
    const viewport = useRef(null);
    const [frame, setFrame] = useState(null);
    const [width, setWidth] = useState(0);
    const scale = Math.min(1, width / (mobile ? MOBILE_WIDTH : DESKTOP_WIDTH));

    useLayoutEffect(() => {
        const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
        observer.observe(viewport.current);
        return () => observer.disconnect();
    }, []);

    const cache = useMemo(() => frame && createCache({
        key: "storefront",
        container: frame.contentDocument.head,
    }), [frame]);

    return (
        <Box
            ref={viewport}
            sx={{
                position: "relative",
                overflow: "hidden",
                width: "100%",
                maxWidth: mobile ? MOBILE_WIDTH : "none",
                height: thumbnail ? "auto" : "100%",
                aspectRatio: thumbnail ? "16 / 9" : "auto",
                mx: "auto",
                bgcolor: "background.paper",
                borderRadius: thumbnail ? 0 : mobile ? 2 : 1,
                boxShadow: thumbnail ? 0 : 2,
                pointerEvents: thumbnail ? "none" : "auto",
            }}
        >
            {scale > 0 && (
                <iframe
                    ref={setFrame}
                    title={title}
                    aria-hidden={thumbnail || undefined}
                    tabIndex={thumbnail ? -1 : undefined}
                    style={{
                        display: "block",
                        border: 0,
                        width: `${100 / scale}%`,
                        height: `${100 / scale}%`,
                        transform: `scale(${scale})`,
                        transformOrigin: "top left",
                    }}
                />
            )}
            {cache && createPortal(
                <CacheProvider value={cache}>
                    <CssBaseline />
                    <style>{phoneInputStyles}</style>
                    {thumbnail && <style>{"html { overflow: hidden }"}</style>}
                    <StorefrontDeviceContext.Provider value={mobile ? "mobile" : "desktop"}>
                        {children}
                    </StorefrontDeviceContext.Provider>
                </CacheProvider>,
                frame.contentDocument.body
            )}
        </Box>
    );
}

StorefrontPreview.propTypes = {
    title: PropTypes.string.isRequired,
    mobile: PropTypes.bool,
    thumbnail: PropTypes.bool,
    children: PropTypes.node,
};
