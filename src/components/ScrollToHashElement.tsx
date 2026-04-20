import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * ScrollToHashElement component
 * 
 * Handles scrolling to elements specified in the URL hash (e.g., /#topic-wise)
 * when navigating between pages in React Router.
 */
const ScrollToHashElement = () => {
    const { hash, key } = useLocation();

    useEffect(() => {
        if (hash) {
            // Small timeout to ensure the DOM has rendered, 
            // especially important when navigating from another page
            const timeoutId = setTimeout(() => {
                const id = hash.replace("#", "");
                const element = document.getElementById(id);
                if (element) {
                    element.scrollIntoView({
                        behavior: "smooth",
                        block: "start"
                    });
                }
            }, 200);

            return () => clearTimeout(timeoutId);
        }
    }, [hash, key]);

    return null;
};

export default ScrollToHashElement;
