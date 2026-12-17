import { useState, useEffect, useRef } from "react"
import RegLogo from "../../src/assets/image/logoBlue.png"
import Animate from "./Animate"

const navLinks = [
    { label: "How it works", page: "how-it-works" },
    { label: "Contact", page: "contact" },
]

const Header = ({ onLogin, onSignup, navigate, user, onLogout }) => {
    const [menuOpen, setMenuOpen] = useState(false)
    const headerRef = useRef(null)

    const closeMenu = () => setMenuOpen(false)

    const handleNav = (page) => {
        navigate(page)
        closeMenu()
    }

    const handleLogin = () => {
        onLogin?.()
        closeMenu()
    }

    const handleSignup = () => {
        onSignup?.()
        closeMenu()
    }

    // Close on outside click / Escape
    useEffect(() => {
        if (!menuOpen) return

        const handleClickOutside = (e) => {
            if (headerRef.current && !headerRef.current.contains(e.target)) closeMenu()
        }
        const handleEscape = (e) => {
            if (e.key === "Escape") closeMenu()
        }

        document.addEventListener("mousedown", handleClickOutside)
        document.addEventListener("touchstart", handleClickOutside)
        document.addEventListener("keydown", handleEscape)
        return () => {
            document.removeEventListener("mousedown", handleClickOutside)
            document.removeEventListener("touchstart", handleClickOutside)
            document.removeEventListener("keydown", handleEscape)
        }
    }, [menuOpen])

    // Auto-close when screen grows to desktop size
    useEffect(() => {
        const mq = window.matchMedia("(min-width: 768px)")
        const handler = (e) => e.matches && closeMenu()
        mq.addEventListener("change", handler)
        return () => mq.removeEventListener("change", handler)
    }, [])

    return (
        <header ref={headerRef} className="w-full h-23 bg-[#EEEFFF] flex justify-center items-center sticky top-0 z-100">
            <Animate as="div" variant="fade-down" trigger="load" duration={600} className="w-[90%] max-w-400 h-full border-b border-solid border-[#DADDF0] flex justify-between items-center gap-5">
                {/* Logo */}
                <section className="w-auto h-auto" onClick={() => handleNav("home")}>
                    <img src={RegLogo} alt="logo" className="h-7 sm:h-10 cursor-pointer" />
                </section>

                {/* Desktop nav */}
                <section className="w-auto h-auto hidden md:flex justify-center items-center gap-9 list-none">
                    {navLinks.map((link) => (
                        <li
                            key={link.page}
                            onClick={() => navigate(link.page)}
                            className="font-outfit text-[14px] text-[#191C29] font-semibold cursor-pointer hover:text-[#4C3FF0] transition-colors"
                        >
                            {link.label}
                        </li>
                    ))}
                </section>

                {/* Desktop buttons */}
                <section className="w-auto h-auto hidden md:flex justify-center items-center gap-4">
                    <button onClick={onLogin} className="cursor-pointer font-outfit px-5 h-12 rounded-[10px] w-auto font-semibold text-[14px] bg-transparent hover:bg-[#4C3FF0] text-[#191C29] hover:text-[#FFFFFF] transition-colors">
                        Log in
                    </button>
                    <button onClick={onSignup} className="cursor-pointer font-outfit px-5 h-12 rounded-[10px] w-auto font-semibold text-[14px] bg-[#4C3FF0] hover:bg-[#3328d4] text-[#FFFFFF] transition-colors">
                        Sign up
                    </button>
                </section>

                {/* Mobile hamburger */}
                <button
                    type="button"
                    onClick={() => setMenuOpen((prev) => !prev)}
                    aria-label={menuOpen ? "Close menu" : "Open menu"}
                    aria-expanded={menuOpen}
                    aria-controls="mobile-menu"
                    className="md:hidden relative w-11 h-11 rounded-[10px] flex items-center justify-center cursor-pointer hover:bg-[#DADDF0]/60 active:bg-[#DADDF0] transition-colors"
                >
                    <span className="relative block w-5 h-3.5">
                        <span className={`absolute left-0 w-full h-0.5 rounded-full bg-[#191C29] transition-all duration-300 ${menuOpen ? "top-1.5 rotate-45" : "top-0"}`} />
                        <span className={`absolute left-0 top-1.5 w-full h-0.5 rounded-full bg-[#191C29] transition-all duration-300 ${menuOpen ? "opacity-0 scale-x-0" : "opacity-100"}`} />
                        <span className={`absolute left-0 w-full h-0.5 rounded-full bg-[#191C29] transition-all duration-300 ${menuOpen ? "top-1.5 -rotate-45" : "top-3"}`} />
                    </span>
                </button>
            </Animate>

            {/* Mobile dropdown */}
            <div
                id="mobile-menu"
                className={`flex flex-col justify-center items-center md:hidden absolute top-full left-0 w-full bg-[#EEEFFF] border-b border-solid border-[#DADDF0] shadow-[0_16px_32px_-12px_rgba(25,28,41,0.18)] transition-all duration-300 ease-out ${
                    menuOpen
                        ? "opacity-100 translate-y-0 visible pointer-events-auto"
                        : "opacity-0 -translate-y-3 invisible pointer-events-none"
                }`}
            >
                <div className="w-[90%] mx-auto py-4 flex flex-col">
                    <ul className="list-none flex flex-col">
                        {navLinks.map((link) => (
                            <li key={link.page}>
                                <button
                                    type="button"
                                    onClick={() => handleNav(link.page)}
                                    className="w-full flex items-center justify-between py-4 border-b border-solid border-[#DADDF0] font-outfit text-[16px] text-[#191C29] font-semibold cursor-pointer hover:text-[#4C3FF0] transition-colors"
                                >
                                    {link.label}
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="opacity-50">
                                        <path d="M9 18l6-6-6-6" />
                                    </svg>
                                </button>
                            </li>
                        ))}
                    </ul>

                    <div className="flex flex-col gap-3 pt-5 pb-2">
                        <button
                            onClick={handleLogin}
                            className="cursor-pointer font-outfit w-full h-12 rounded-[10px] font-semibold text-[14px] border border-solid border-[#4C3FF0] text-[#4C3FF0] bg-transparent hover:bg-[#4C3FF0] hover:text-[#FFFFFF] transition-colors"
                        >
                            Log in
                        </button>
                        <button
                            onClick={handleSignup}
                            className="cursor-pointer font-outfit w-full h-12 rounded-[10px] font-semibold text-[14px] bg-[#4C3FF0] hover:bg-[#3328d4] text-[#FFFFFF] transition-colors"
                        >
                            Sign up
                        </button>
                    </div>
                </div>
            </div>
        </header>
    )
}

export default Header








// import RegLogo from "../../src/assets/image/logoBlue.png"
// import Animate from "./Animate"


// const Header = ({ onLogin, onSignup, navigate, user, onLogout }) => {
//     return (
//         <header className="w-full h-23 bg-[#EEEFFF] flex justify-center items-center sticky top-0 z-100 ">
//             <Animate as="header" variant="fade-down" trigger="load" duration={600} className="w-[90%] max-w-400 h-full border-b border-solid border-[#DADDF0] flex justify-between items-center gap-5">
//                 <section className="w-auto h-auto " onClick={() => navigate("home")}>
//                     <img src={RegLogo} alt="logo" className="h-7 sm:h-10 cursor-pointer"  />
//                 </section>
//                 <section className="w-auto h-auto hidden md:flex justify-center items-center gap-9 list-none  ">
//                     <li onClick={() => navigate("how-it-works")} className="font-outfit text-[14px] text-[#191C29] font-semibold cursor-pointer">
//                         How it works
//                     </li>
//                     {/* <li className="font-outfit text-[14px] text-[#191C29] font-semibold cursor-pointer">
//                         Services
//                     </li>
//                     <li className="font-outfit text-[14px] text-[#191C29] font-semibold cursor-pointer">
//                         Help Center
//                     </li> */}
//                     <li onClick={() => navigate("contact")} className="font-outfit text-[14px] text-[#191C29] font-semibold cursor-pointer">
//                         Contact
//                     </li>
//                 </section>
//                 <section className="w-auto h-auto flex justify-center items-center gap-4 ">
//                     {/* <button onClick={onLogin} className="cursor-pointer font-outfit px-5 h-12 rounded-[10px] w-auto font-semibold text-[12px] sm:text-[14px] bg-transparent hover:bg-[#4C3FF0] text-[#191C29] hover:text-[#FFFFFF]">
                        
//                     </button> */}
//                     <button onClick={onLogin} className="cursor-pointer font-outfit px-5 h-12 rounded-[10px] w-auto font-semibold text-[12px] sm:text-[14px] bg-transparent hover:bg-[#4C3FF0] text-[#191C29] hover:text-[#FFFFFF]">
//                         Log in
//                     </button>
//                     <button onClick={onSignup} className="cursor-pointer font-outfit px-5 h-12 rounded-[10px] w-auto font-semibold text-[12px] sm:text-[14px] bg-[#4C3FF0] hover:bg-[#3328d4] text-[#FFFFFF]">
//                         Sign up
//                     </button>
//                 </section>
//             </Animate>
//         </header>
//     )
// }


// export default Header