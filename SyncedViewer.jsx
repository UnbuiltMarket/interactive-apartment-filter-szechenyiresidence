import * as React from "react"
import { useState, useRef, useEffect, useCallback } from "react"
// react-dom portal removed — filter bar is in normal flow
import { addPropertyControls, ControlType, RenderTarget } from "framer"

// ─── SVG VIEWBOX ────────────────────────────────────────────────────────────
const SVG_W = 2048
const SVG_H = 2048

// ─── HELPERS ────────────────────────────────────────────────────────────────
const formatArea = (val) =>
    val != null ? `${String(val).replace(".", ",")} m²` : null

const formatTextWithBreaks = (text) => {
    if (!text) return null
    return text.split("|").map((part, i, arr) => (
        <React.Fragment key={i}>
            {part.trim()}
            {i < arr.length - 1 && <br />}
        </React.Fragment>
    ))
}

// Convert polygon points string → SVG path d string
const polygonToPath = (points) => {
    const pairs = points.trim().split(/\s+/)
    return pairs
        .map((p, i) => `${i === 0 ? "M" : "L"}${p}`)
        .join(" ") + "Z"
}

// Convert rect attributes → SVG path d string
const rectToPath = (x, y, w, h) =>
    `M${x},${y}h${w}v${h}h-${w}Z`

// Resolve any SVG shape to a <path d="…"> string
const resolvePathD = (apt) => {
    if (apt.svgType === "polygon") return polygonToPath(apt.svgPath)
    if (apt.svgType === "rect")
        return rectToPath(apt.svgX, apt.svgY, apt.svgW, apt.svgH)
    return apt.svgPath // already a path d string
}

// ─── CARD COMPONENT ─────────────────────────────────────────────────────────
function ApartmentCard({ apt, isActive, accentColor, cardBg, cardBgActive }) {
    const hasTerrace = apt.areaTerrace != null

    return (
        <div
            style={{
                width: "100%",
                height: "100%",
                background: isActive ? cardBgActive : cardBg,
                borderRadius: "24px",
                border: `1px solid ${isActive ? "rgba(255,255,255,0.25)" : "rgba(255,255,255,0.08)"}`,
                display: "flex",
                alignItems: "center",
                gap: "0",
                overflow: "hidden",
                transition: "background 0.2s ease, border-color 0.2s ease",
                boxSizing: "border-box",
            }}
        >
            {/* Unit number pill */}
            <div
                style={{
                    flexShrink: 0,
                    width: "88px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    alignSelf: "stretch",
                    background: isActive ? accentColor : "rgba(255,255,255,0.06)",
                    transition: "background 0.2s ease",
                }}
            >
                <span
                    style={{
                        fontFamily: "inherit",
                        fontWeight: 800,
                        fontSize: "clamp(20px, 2.5vw, 28px)",
                        color: "#FFFFFF",
                        letterSpacing: "-0.5px",
                    }}
                >
                    {apt.unit}
                </span>
            </div>

            {/* Floorplan thumbnail */}
            <div
                style={{
                    flexShrink: 0,
                    width: "72px",
                    height: "72px",
                    margin: "0 12px",
                    borderRadius: "12px",
                    overflow: "hidden",
                    background: "rgba(255,255,255,0.05)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                }}
            >
                {apt.floorplan ? (
                    <img
                        src={apt.floorplan}
                        alt={`${apt.unit} alaprajz`}
                        style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "contain",
                        }}
                    />
                ) : (
                    <span style={{ color: "rgba(255,255,255,0.2)", fontSize: "10px" }}>—</span>
                )}
            </div>

            {/* Area info */}
            <div
                style={{
                    flex: 1,
                    display: "flex",
                    alignItems: "center",
                    gap: "0",
                    minWidth: 0,
                }}
            >
                <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                        style={{
                            fontFamily: "inherit",
                            fontWeight: 700,
                            fontSize: "clamp(13px, 1.4vw, 16px)",
                            color: "#FFFFFF",
                            whiteSpace: "nowrap",
                        }}
                    >
                        Beltér
                    </div>
                    <div
                        style={{
                            fontFamily: "inherit",
                            fontWeight: 400,
                            fontSize: "clamp(11px, 1.2vw, 14px)",
                            color: "rgba(255,255,255,0.6)",
                            marginTop: "2px",
                            whiteSpace: "nowrap",
                        }}
                    >
                        {formatArea(apt.areaInterior)}
                    </div>
                </div>

                {hasTerrace && (
                    <>
                        <div
                            style={{
                                width: "1px",
                                height: "32px",
                                background: "rgba(255,255,255,0.15)",
                                flexShrink: 0,
                                margin: "0 12px",
                            }}
                        />
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <div
                                style={{
                                    fontFamily: "inherit",
                                    fontWeight: 700,
                                    fontSize: "clamp(13px, 1.4vw, 16px)",
                                    color: "#FFFFFF",
                                    whiteSpace: "nowrap",
                                }}
                            >
                                Terasz
                            </div>
                            <div
                                style={{
                                    fontFamily: "inherit",
                                    fontWeight: 400,
                                    fontSize: "clamp(11px, 1.2vw, 14px)",
                                    color: "rgba(255,255,255,0.6)",
                                    marginTop: "2px",
                                    whiteSpace: "nowrap",
                                }}
                            >
                                {formatArea(apt.areaTerrace)}
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* Arrow button */}
            <a
                href={apt.available ? apt.detailUrl : undefined}
                style={{
                    flexShrink: 0,
                    width: "56px",
                    height: "56px",
                    borderRadius: "50%",
                    background: isActive ? accentColor : "rgba(255,255,255,0.1)",
                    border: "none",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: apt.available ? "pointer" : "default",
                    margin: "0 16px 0 12px",
                    flexShrink: 0,
                    transition: "background 0.2s ease",
                    textDecoration: "none",
                    pointerEvents: apt.available ? "auto" : "none",
                    opacity: apt.available ? 1 : 0.4,
                }}
            >
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                    <path
                        d="M4 9h10M9 4l5 5-5 5"
                        stroke="#FFFFFF"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            </a>
        </div>
    )
}

// ─── MAIN COMPONENT ──────────────────────────────────────────────────────────
export default function SyncedViewer(props) {
    const {
        dataUrl,
        frontImage,
        backImage,
        imageAspectRatio,
        imageOffsetY,
        imageWidth,
        imageHeight,
        imageMaxWidth,
        accentColor,
        activeButtonColor,
        inactiveButtonColor,
        activeTextColor,
        inactiveTextColor,
        cardBg,
        cardBgActive,
        instructionText,
        frontViewText,
        backViewText,
        allFilterText,
        filterOptions,
    } = props

    // ── State ──
    const [apartments, setApartments] = useState([])
    const [loadError, setLoadError] = useState(null)
    const [isMounted, setIsMounted] = useState(false)
    const [isFrontView, setIsFrontView] = useState(true)
    const [activeFilter, setActiveFilter] = useState("All")
    const [renderFilter, setRenderFilter] = useState("All")
    const [activeIndex, setActiveIndex] = useState(0)
    const [isSticking, setIsSticking] = useState(false)
    const [isFading, setIsFading] = useState(false)
    const [showInstruction, setShowInstruction] = useState(true)
    const [isFilterHighlighting, setIsFilterHighlighting] = useState(false)
    // portalMetrics removed — no longer using portal
    const [hotspotCenters, setHotspotCenters] = useState([])

    // ── Refs ──
    const mainContainerRef = useRef(null)
    const pathRefs = useRef([])
    const isAnimationLocked = useRef(false)
    const blinkScrollLockRef = useRef(false)
    const lockedScrollYRef = useRef(null)
    const hasInitiallyBlinkedRef = useRef(false)
    const prevRectTopRef = useRef(0)
    const isAllBlinkingRef = useRef(false)
    const [isAllBlinking, setIsAllBlinkingState] = useState(false)
    const isUnmountedRef = useRef(false)
    const scrollAnimIdRef = useRef(null)
    const isScrollCanceledRef = useRef(false)
    const hoverTimeout = useRef(null)
    const instructionTimeout = useRef(null)
    const lockFailsafeTimeoutRef = useRef(null)
    const filterHighlightTimeoutRef = useRef(null)

    const setBlinking = (val) => {
        isAllBlinkingRef.current = val
        setIsAllBlinkingState(val)
    }

    const isCanvas = RenderTarget.current() === RenderTarget.canvas

    // ── Fetch data on mount ──
    useEffect(() => {
        if (!dataUrl) return
        fetch(dataUrl)
            .then((r) => {
                if (!r.ok) throw new Error(`HTTP ${r.status}`)
                return r.json()
            })
            .then((data) => {
                if (!isUnmountedRef.current) setApartments(data)
            })
            .catch((e) => {
                if (!isUnmountedRef.current) setLoadError(e.message)
            })
    }, [dataUrl])

    // ── Derived data ──
    const currentSide = isFrontView ? "utca" : "udvar"

    // ALL items on current side — including passive overlays like entrance (showCard: false)
    const sideOverlayItems = apartments.filter((apt) => {
        if (isFrontView) return apt.side === "utca" || apt.side === "mindketto"
        return apt.side === "udvar" || apt.side === "mindketto"
    })

    // Card-eligible items only — excludes entrance and any showCard: false
    const sideApartments = sideOverlayItems.filter((apt) => apt.showCard !== false)

    const allFilters = ["All", ...(filterOptions || [])]

    const filteredApartments =
        renderFilter === "All"
            ? sideApartments
            : sideApartments.filter((apt) => apt.category === renderFilter)

    // ── Cleanup ──
    useEffect(() => {
        isUnmountedRef.current = false
        return () => {
            isUnmountedRef.current = true
            ;[
                scrollAnimIdRef,
                lockFailsafeTimeoutRef,
                hoverTimeout,
                instructionTimeout,
                filterHighlightTimeoutRef,
            ].forEach((r) => {
                if (r.current) {
                    if (r === scrollAnimIdRef) cancelAnimationFrame(r.current)
                    else clearTimeout(r.current)
                }
            })
        }
    }, [])

    // ── Mount ──
    useEffect(() => { setIsMounted(true) }, [])

    // ── Smooth scroll utility ──
    const customScrollTo = useCallback((targetY, duration = 600, onComplete = null) => {
        if (typeof window === "undefined") return
        isScrollCanceledRef.current = false
        if (scrollAnimIdRef.current) cancelAnimationFrame(scrollAnimIdRef.current)

        const startY = window.scrollY
        const diff = targetY - startY
        const startTime = performance.now()

        const ease = (t, b, c, d) => {
            t /= d / 2
            if (t < 1) return (c / 2) * t * t + b
            t--
            return (-c / 2) * (t * (t - 2) - 1) + b
        }

        const step = (now) => {
            if (isScrollCanceledRef.current || isUnmountedRef.current) return
            const elapsed = now - startTime
            if (elapsed >= duration) {
                window.scrollTo(0, targetY)
                if (onComplete && !isUnmountedRef.current) onComplete()
                return
            }
            window.scrollTo(0, ease(elapsed, startY, diff, duration))
            scrollAnimIdRef.current = requestAnimationFrame(step)
        }
        scrollAnimIdRef.current = requestAnimationFrame(step)
    }, [])

    // ── Scroll lock (blink entry) ──
    useEffect(() => {
        if (typeof window === "undefined") return
        const prevent = (e) => { if (blinkScrollLockRef.current) e.preventDefault() }
        const preventKeys = (e) => {
            if (!blinkScrollLockRef.current) return
            if (["Space","ArrowUp","ArrowDown","PageUp","PageDown","Home","End"].includes(e.code)) {
                e.preventDefault()
            }
        }
        window.addEventListener("wheel", prevent, { passive: false })
        window.addEventListener("touchmove", prevent, { passive: false })
        window.addEventListener("keydown", preventKeys, { passive: false })
        return () => {
            window.removeEventListener("wheel", prevent)
            window.removeEventListener("touchmove", prevent)
            window.removeEventListener("keydown", preventKeys)
        }
    }, [])

    // ── Instruction badge hide ──
    const hideInstructionTemporarily = () => {
        setShowInstruction(false)
        if (instructionTimeout.current) clearTimeout(instructionTimeout.current)
        instructionTimeout.current = setTimeout(() => {
            if (!isUnmountedRef.current) setShowInstruction(true)
        }, 4000)
    }

    // ── Smooth filter/view transition ──
    const executeSmoothTransition = (callback) => {
        hideInstructionTemporarily()
        isAnimationLocked.current = true
        setIsFading(true)

        setTimeout(() => {
            if (isUnmountedRef.current) return
            callback()
            setActiveIndex(0)
            setIsFilterHighlighting(true)
            if (filterHighlightTimeoutRef.current) clearTimeout(filterHighlightTimeoutRef.current)
            filterHighlightTimeoutRef.current = setTimeout(() => {
                if (!isUnmountedRef.current) setIsFilterHighlighting(false)
            }, 2000)

            if (typeof window !== "undefined" && mainContainerRef.current) {
                setTimeout(() => {
                    if (isUnmountedRef.current || !mainContainerRef.current) return

                    // Scroll to the entry boundary of the sticky block (rect.top === 0),
                    // NOT the absolute page top. This prevents the homepage flash when
                    // the user is deep in the scroll and switches filters.
                    const rect = mainContainerRef.current.getBoundingClientRect()
                    const entryBoundary = window.scrollY + rect.top

                    customScrollTo(entryBoundary, 400, () => {
                        if (!isUnmountedRef.current) {
                            setIsFading(false)
                            setTimeout(() => {
                                if (!isUnmountedRef.current) isAnimationLocked.current = false
                            }, 200)
                        }
                    })
                }, 50)
            } else {
                setIsFading(false)
                isAnimationLocked.current = false
            }
        }, 200)
    }

    const applyFilter = (cat) => {
        if (activeFilter === cat) return
        setActiveFilter(cat)
        executeSmoothTransition(() => setRenderFilter(cat))
    }

    const handleViewChange = (side) => {
        if ((side === "front" && isFrontView) || (side === "back" && !isFrontView)) return
        executeSmoothTransition(() => {
            setIsFrontView(side === "front")
            setActiveFilter("All")
            setRenderFilter("All")
        })
    }

    // Portal metrics effect removed — filter bar is in normal document flow

    // ── Hotspot centers ──
    useEffect(() => {
        if (!isMounted) return
        setHotspotCenters(
            filteredApartments.map((_, i) => {
                const node = pathRefs.current[i]
                if (node) {
                    try {
                        const bbox = node.getBBox()
                        if (bbox.width > 0 && bbox.height > 0)
                            return { cx: bbox.x + bbox.width / 2, cy: bbox.y + bbox.height / 2 }
                    } catch (e) {}
                }
                return null
            })
        )
    }, [filteredApartments, isMounted])

    // ── Main scroll handler ──
    useEffect(() => {
        if (typeof window === "undefined") return
        let ticking = false

        const handleInterrupt = () => {
            isScrollCanceledRef.current = true
            if (!blinkScrollLockRef.current) isAnimationLocked.current = false
        }

        const handleScroll = () => {
            if (ticking) return
            ticking = true
            window.requestAnimationFrame(() => {
                if (isUnmountedRef.current || !mainContainerRef.current) { ticking = false; return }

                const rect = mainContainerRef.current.getBoundingClientRect()
                const totalScrollable = rect.height - window.innerHeight
                const isScrollingDown = prevRectTopRef.current > rect.top
                prevRectTopRef.current = rect.top

                const sticking = rect.top <= 10 && rect.bottom >= window.innerHeight - 10
                setIsSticking(sticking)

                if (sticking && !hasInitiallyBlinkedRef.current) {
                    hasInitiallyBlinkedRef.current = true
                    setBlinking(true)
                    blinkScrollLockRef.current = true

                    if (lockFailsafeTimeoutRef.current) clearTimeout(lockFailsafeTimeoutRef.current)
                    lockFailsafeTimeoutRef.current = setTimeout(() => {
                        if (blinkScrollLockRef.current && !isUnmountedRef.current) {
                            blinkScrollLockRef.current = false
                            lockedScrollYRef.current = null
                        }
                    }, 2000)

                    let targetY = window.scrollY
                    if (isScrollingDown) {
                        targetY = window.scrollY + rect.top
                        setActiveIndex(0)
                    } else {
                        targetY = window.scrollY + (rect.bottom - window.innerHeight)
                        setActiveIndex(filteredApartments.length - 1)
                    }
                    lockedScrollYRef.current = targetY

                    setTimeout(() => {
                        if (isUnmountedRef.current) return
                        setBlinking(false)
                        blinkScrollLockRef.current = false
                        lockedScrollYRef.current = null
                        if (lockFailsafeTimeoutRef.current) clearTimeout(lockFailsafeTimeoutRef.current)
                    }, 1333)
                } else if (!sticking) {
                    hasInitiallyBlinkedRef.current = false
                }

                if (blinkScrollLockRef.current && lockedScrollYRef.current !== null) {
                    if (window.scrollY !== lockedScrollYRef.current)
                        window.scrollTo(0, lockedScrollYRef.current)
                    ticking = false
                    return
                }

                if (!isAnimationLocked.current && !isAllBlinkingRef.current && totalScrollable > 0) {
                    let progress = Math.max(0, Math.min(1, -rect.top / totalScrollable))
                    let newIndex = Math.round(progress * (filteredApartments.length - 1))
                    newIndex = Math.min(newIndex, filteredApartments.length - 1)
                    if (newIndex >= 0) setActiveIndex((prev) => prev !== newIndex ? newIndex : prev)
                }
                ticking = false
            })
        }

        window.addEventListener("wheel", handleInterrupt, { passive: true })
        window.addEventListener("touchmove", handleInterrupt, { passive: true })
        window.addEventListener("scroll", handleScroll, { passive: true })
        handleScroll()

        return () => {
            window.removeEventListener("wheel", handleInterrupt)
            window.removeEventListener("touchmove", handleInterrupt)
            window.removeEventListener("scroll", handleScroll)
        }
    }, [filteredApartments])

    // ── Hover handler ──
    const handleSvgHover = (filteredIndex) => {
        if (!isSticking || isAllBlinkingRef.current || blinkScrollLockRef.current) return
        if (activeIndex === filteredIndex) return
        if (typeof window === "undefined" || !mainContainerRef.current) return

        if (hoverTimeout.current) clearTimeout(hoverTimeout.current)
        setActiveIndex(filteredIndex)
        isAnimationLocked.current = true

        hoverTimeout.current = setTimeout(() => {
            if (isUnmountedRef.current || !mainContainerRef.current) {
                isAnimationLocked.current = false
                return
            }
            const rect = mainContainerRef.current.getBoundingClientRect()
            const totalScrollable = rect.height - window.innerHeight
            const progress = filteredApartments.length > 1 ? filteredIndex / (filteredApartments.length - 1) : 0
            const targetY = window.scrollY + rect.top + progress * totalScrollable
            customScrollTo(targetY, 300, () => {
                if (!isUnmountedRef.current) isAnimationLocked.current = false
            })
        }, 50)
    }

    // ── Dynamic height ──
    const SCROLL_PER_ITEM = 150
    const dynamicHeight =
        filteredApartments.length > 0
            ? `calc(100vh + ${filteredApartments.length * SCROLL_PER_ITEM}px)`
            : "100vh"

    // ── Filter bar ──
    const getButtonStyle = (isActive) => ({
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        height: "44px",
        padding: "0 20px",
        borderRadius: "30px",
        border: isActive ? "1px solid rgba(255,255,255,0.25)" : "1px solid transparent",
        boxSizing: "border-box",
        cursor: "pointer",
        fontFamily: "inherit",
        fontWeight: 700,
        fontSize: "13px",
        whiteSpace: "nowrap",
        transform: isActive ? "scale(0.98)" : "scale(1)",
        boxShadow: isActive ? "0 4px 12px rgba(0,0,0,0.15)" : "none",
        background: isActive ? activeButtonColor : inactiveButtonColor,
        color: isActive ? activeTextColor : inactiveTextColor,
        transition: "all 0.3s cubic-bezier(0.16,1,0.3,1)",
    })

    const filterBar = (
        <div
            style={{
                display: "flex",
                justifyContent: "center",
                width: "100%",
                pointerEvents: "none",
            }}
        >
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    height: "64px",
                    gap: "8px",
                    padding: "8px 24px",
                    boxSizing: "border-box",
                    backgroundColor: "rgba(255,255,255,0.1)",
                    backdropFilter: "blur(12px)",
                    WebkitBackdropFilter: "blur(12px)",
                    border: "1px solid rgba(255,255,255,0.2)",
                    borderRadius: "40px",
                    boxShadow: "0 4px 16px rgba(0,0,0,0.1)",
                    pointerEvents: "auto",
                }}
            >
                {/* View toggles */}
                <div style={{ display: "flex", gap: "8px" }}>
                    <button style={getButtonStyle(isFrontView)} onClick={() => handleViewChange("front")}>
                        {formatTextWithBreaks(frontViewText)}
                    </button>
                    <button style={getButtonStyle(!isFrontView)} onClick={() => handleViewChange("back")}>
                        {formatTextWithBreaks(backViewText)}
                    </button>
                </div>

                {/* Separator */}
                <div style={{ width: "1px", height: "32px", background: "rgba(255,255,255,0.2)", margin: "0 8px" }} />

                {/* Category filters */}
                <div style={{ display: "flex", gap: "8px" }}>
                    {allFilters.map((cat) => (
                        <button
                            key={cat}
                            style={getButtonStyle(activeFilter === cat)}
                            onClick={() => applyFilter(cat)}
                        >
                            {cat === "All" ? formatTextWithBreaks(allFilterText) : formatTextWithBreaks(cat)}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    )

    // ── No portal — filter bar lives inside the sticky block, scrolls with content ──

    // ── Loading / error states ──
    if (!dataUrl) {
        return (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: "rgba(255,255,255,0.4)", fontFamily: "inherit", fontSize: "14px" }}>
                Set a Data URL in property controls
            </div>
        )
    }

    if (loadError) {
        return (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: "rgba(255,100,100,0.8)", fontFamily: "inherit", fontSize: "14px" }}>
                Failed to load data: {loadError}
            </div>
        )
    }

    if (apartments.length === 0) {
        return (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: "rgba(255,255,255,0.4)", fontFamily: "inherit", fontSize: "14px" }}>
                Loading apartments…
            </div>
        )
    }

    // ── Render ──
    const currentImage = isFrontView ? frontImage : backImage
    const n = filteredApartments.length

    // Card sizing — fit all cards in viewport with gaps
    const CARD_GAP = 12
    const CARD_LIST_PADDING_V = 80 // top+bottom breathing room
    const totalGaps = Math.max(0, n - 1) * CARD_GAP
    const cardHeight = n > 0
        ? `calc((100vh - ${CARD_LIST_PADDING_V + totalGaps}px) / ${n})`
        : "80px"

    return (
        <div
            ref={mainContainerRef}
            style={{ width: "100%", height: dynamicHeight, position: "relative", outline: "none" }}
            tabIndex={-1}
        >
            {/* Filter bar lives in normal flow — scrolls with the component */}

            {/* Sticky viewport */}
            <div
                style={{
                    position: "sticky",
                    top: 0,
                    height: "100vh",
                    display: "flex",
                    width: "100%",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "0 80px",
                    boxSizing: "border-box",
                }}
            >
                {/* Filter bar — top of sticky block, above image and cards */}
                <div style={{
                    position: "absolute",
                    top: "20px",
                    left: 0,
                    right: 0,
                    width: "100%",
                    zIndex: 20,
                    display: "flex",
                    justifyContent: "center",
                    pointerEvents: "none",
                }}>
                    {filterBar}
                </div>

                <div
                    style={{
                        display: "flex",
                        width: "100%",
                        maxWidth: `${imageMaxWidth * 2 + 80}px`,
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "80px",
                    }}
                >
                    {/* ── LEFT: Building image ── */}
                    <div style={{ flex: "1 1 50%", width: "50%", display: "flex", justifyContent: "center", alignItems: "center" }}>
                        <div
                            style={{
                                position: "relative",
                                width: "100%",
                                aspectRatio: imageAspectRatio,
                                transform: `translateY(${imageOffsetY}px)`,
                                borderRadius: "36px",
                                overflow: "hidden",
                                boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
                                cursor: "pointer",
                                border: "1px solid rgba(255,255,255,0.15)",
                                boxSizing: "border-box",
                            }}
                            onMouseEnter={hideInstructionTemporarily}
                            onMouseMove={hideInstructionTemporarily}
                        >
                            {/* CSS animations */}
                            <style>{`
                                @keyframes doubleBlinkInactive{0%{opacity:1}25%{opacity:.2}50%{opacity:1}75%{opacity:.2}100%{opacity:1}}
                                @keyframes doubleBlinkActive{0%{opacity:1}25%{opacity:.2}50%{opacity:1}75%{opacity:.2}100%{opacity:.2}}
                                @keyframes activeWindowBreathe{0%{opacity:0}50%{opacity:.8}100%{opacity:0}}
                                @keyframes filterHighlightInactive{0%{opacity:1}25%{opacity:.2}50%{opacity:1}75%{opacity:.2}100%{opacity:1}}
                                @keyframes filterHighlightActive{0%{opacity:1}25%{opacity:.2}50%{opacity:1}75%{opacity:.2}100%{opacity:0}}
                            `}</style>

                            {/* Base building image */}
                            <img
                                src={currentImage}
                                style={{ width: "100%", height: "100%", objectFit: "cover", position: "absolute" }}
                                alt="Building render"
                            />

                            {/* Dark overlays — sideOverlayItems includes entrance + all apartments */}
                            {sideOverlayItems.map((apt) => {
                                    const isPassive = apt.showCard === false
                                    const filteredIndex = filteredApartments.findIndex((f) => f.id === apt.id)
                                    const isInFilter = !isPassive && filteredIndex !== -1
                                    const isActive = isInFilter && activeIndex === filteredIndex

                                    // Entrance blinks with the group but never goes to opacity 0
                                    // (it has no active state — it's always a dark overlay)
                                    let animation = "none"
                                    if (isAllBlinking) {
                                        animation = isPassive
                                            ? "doubleBlinkInactive 1.333s ease-in-out forwards"
                                            : isActive
                                                ? "doubleBlinkActive 1.333s ease-in-out forwards"
                                                : "doubleBlinkInactive 1.333s ease-in-out forwards"
                                    } else if (isFilterHighlighting && isInFilter) {
                                        animation = isActive
                                            ? "filterHighlightActive 2s ease-in-out forwards"
                                            : "filterHighlightInactive 2s ease-in-out forwards"
                                    } else if (isActive && !isAllBlinking) {
                                        animation = "activeWindowBreathe 2s ease-in-out infinite"
                                    }

                                    const overlayUrl = apt.side === "mindketto"
                                        ? (isFrontView ? apt.overlayUtca : apt.overlayUdvar) || apt.overlay
                                        : apt.overlay

                                    return overlayUrl ? (
                                        <img
                                            key={`overlay-${apt.id}`}
                                            src={overlayUrl}
                                            style={{
                                                width: "100%",
                                                height: "100%",
                                                objectFit: "cover",
                                                position: "absolute",
                                                top: 0,
                                                left: 0,
                                                // Passive overlays (entrance) never go fully transparent
                                                opacity: isPassive ? 1 : isActive ? 0 : 1,
                                                transition: "opacity 0.15s ease",
                                                pointerEvents: "none",
                                                animation,
                                            }}
                                            alt=""
                                        />
                                    ) : null
                                })}

                            {/* SVG hitboxes */}
                            <svg
                                viewBox={`0 0 ${imageWidth} ${imageHeight}`}
                                style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", zIndex: 10 }}
                            >
                                {filteredApartments.map((apt, filteredIndex) => {
                                    const pathD = resolvePathD(apt)
                                    return (
                                        <path
                                            key={apt.id}
                                            ref={(el) => (pathRefs.current[filteredIndex] = el)}
                                            d={pathD}
                                            fill="transparent"
                                            stroke="transparent"
                                            onMouseEnter={() => handleSvgHover(filteredIndex)}
                                            style={{ cursor: "pointer" }}
                                        />
                                    )
                                })}
                            </svg>

                            {/* Instruction badge */}
                            <div
                                style={{
                                    position: "absolute",
                                    bottom: "28px",
                                    left: "50%",
                                    transform: "translateX(-50%)",
                                    zIndex: 12,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    minHeight: "48px",
                                    padding: "8px 24px",
                                    borderRadius: "24px",
                                    backgroundColor: "rgba(255,255,255,0.1)",
                                    backdropFilter: "blur(10px)",
                                    border: "1px solid rgba(255,255,255,0.2)",
                                    opacity: showInstruction ? 1 : 0.6,
                                    pointerEvents: "none",
                                    transition: "opacity 0.4s cubic-bezier(0.16,1,0.3,1)",
                                    whiteSpace: "nowrap",
                                }}
                            >
                                <span style={{ color: "#FFFFFF", fontFamily: "inherit", fontSize: "14px", fontWeight: 700 }}>
                                    {formatTextWithBreaks(instructionText)}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* ── RIGHT: Card list ── */}
                    <div style={{ flex: "1 1 50%", width: "50%", display: "flex", justifyContent: "center", alignItems: "center" }}>
                        <div
                            style={{
                                width: "100%",
                                height: "100vh",
                                display: "flex",
                                flexDirection: "column",
                                justifyContent: "center",
                                gap: `${CARD_GAP}px`,
                                // Top padding accounts for filter bar height (~84px) + breathing room
                                padding: `${CARD_LIST_PADDING_V / 2 + 52}px 0 ${CARD_LIST_PADDING_V / 2}px`,
                                boxSizing: "border-box",
                                opacity: isFading ? 0 : 1,
                                transition: "opacity 0.2s ease",
                                transform: `translateY(${imageOffsetY}px)`,
                            }}
                        >
                            {filteredApartments.map((apt, filteredIndex) => {
                                const isActive = activeIndex === filteredIndex
                                return (
                                    <div
                                        key={apt.id}
                                        style={{
                                            width: "100%",
                                            height: cardHeight,
                                            minHeight: "64px",
                                            maxHeight: "120px",
                                            flexShrink: 0,
                                            zIndex: isActive ? 10 : 2,
                                            transform: isActive ? "scale(1.04)" : "scale(0.97)",
                                            opacity: isActive ? 1 : 0.55,
                                            filter: isActive ? "saturate(100%)" : "saturate(60%)",
                                            transition: "transform 0.2s cubic-bezier(0.34,1.56,0.64,1), opacity 0.15s ease, filter 0.15s ease",
                                            cursor: "pointer",
                                        }}
                                        onClick={() => handleSvgHover(filteredIndex)}
                                    >
                                        <ApartmentCard
                                            apt={apt}
                                            isActive={isActive}
                                            accentColor={accentColor}
                                            cardBg={cardBg}
                                            cardBgActive={cardBgActive}
                                        />
                                    </div>
                                )
                            })}

                            {filteredApartments.length === 0 && (
                                <div style={{ color: "rgba(255,255,255,0.3)", fontFamily: "inherit", fontSize: "14px", textAlign: "center" }}>
                                    Nincs találat
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

// ─── PROPERTY CONTROLS ───────────────────────────────────────────────────────
addPropertyControls(SyncedViewer, {
    dataUrl: {
        type: ControlType.String,
        title: "Data URL",
        defaultValue: "https://raw.githubusercontent.com/YOUR_USERNAME/YOUR_REPO/main/apartments.json",
        description: "Raw GitHub URL to apartments.json",
    },
    frontImage: { type: ControlType.Image, title: "Front (Utca) Image" },
    backImage: { type: ControlType.Image, title: "Back (Udvar) Image" },
    imageMaxWidth: {
        type: ControlType.Number,
        title: "Image Max Width",
        defaultValue: 800,
        min: 300,
        max: 2000,
        step: 10,
    },
    imageAspectRatio: {
        type: ControlType.String,
        title: "Aspect Ratio",
        defaultValue: "1/1",
    },
    imageOffsetY: {
        type: ControlType.Number,
        title: "Image Y Offset",
        defaultValue: 0,
        min: -300,
        max: 300,
        step: 5,
    },
    imageWidth: {
        type: ControlType.Number,
        title: "SVG Viewbox W",
        defaultValue: 2048,
    },
    imageHeight: {
        type: ControlType.Number,
        title: "SVG Viewbox H",
        defaultValue: 2048,
    },
    filterOptions: {
        type: ControlType.Array,
        title: "Filter Categories",
        control: { type: ControlType.String },
        defaultValue: ["Stúdió", "1 háló", "3 háló"],
    },
    accentColor: {
        type: ControlType.Color,
        title: "Accent Color",
        defaultValue: "#4B000F",
    },
    activeButtonColor: {
        type: ControlType.Color,
        title: "Active Btn BG",
        defaultValue: "#4B000F",
    },
    inactiveButtonColor: {
        type: ControlType.Color,
        title: "Inactive Btn BG",
        defaultValue: "transparent",
    },
    activeTextColor: {
        type: ControlType.Color,
        title: "Active Text",
        defaultValue: "#FFFFFF",
    },
    inactiveTextColor: {
        type: ControlType.Color,
        title: "Inactive Text",
        defaultValue: "#FFFFFF",
    },
    cardBg: {
        type: ControlType.Color,
        title: "Card BG",
        defaultValue: "rgba(255,255,255,0.08)",
    },
    cardBgActive: {
        type: ControlType.Color,
        title: "Card BG Active",
        defaultValue: "rgba(255,255,255,0.14)",
    },
    instructionText: {
        type: ControlType.String,
        title: "Badge Text",
        defaultValue: "Interaktív Lakásválasztó",
    },
    frontViewText: {
        type: ControlType.String,
        title: "Front Tab",
        defaultValue: "Utcafronti Lakások",
    },
    backViewText: {
        type: ControlType.String,
        title: "Back Tab",
        defaultValue: "Udvarra Néző Lakások",
    },
    allFilterText: {
        type: ControlType.String,
        title: "All Filter Text",
        defaultValue: "Teljes Kínálat",
    },
})
