import Logo from "../assets/image/logo.png"
import Animate, { AnimateGroup } from "./Animate"


const NewFooter = ({onLogin, onSignup, navigate}) => {
    return (
        <footer className=" overflow-hidden w-full h-auto bg-[#101319] flex justify-center items-center py-20 ">
            <Animate variant="zoom-in" trigger="load" className="w-[90%] max-w-400 h-auto flex flex-col gap-15 ">
                <AnimateGroup trigger="load" stagger={80} delay={200} variant="fade-up" className="w-full h-auto flex justify-between items-start gap-8 overflow-hidden flex-col sm:flex-row">
                    <Animate className="w-full sm:w-80 h-auto flex flex-col gap-5 shrink-0">
                        <div onClick={() => navigate("home")}>
                            <img src={Logo} alt="Logo" className="h-10 w-auto" />
                        </div>
                        <p className="w-full h-auto font-normal text-[14px] font-outfit text-[#C5CBD9]">
                            Escrow for clients and technology service providers. Agree on the work, protect the payment, and move forward together.
                        </p>
                    </Animate>
                    <Animate className="flex-1 h-auto w-full lg:max-w-150 flex justify-start lg:justify-between items-start  gap-12 flex-wrap ">
                        <nav className="w-37 h-auto list-none flex flex-col gap-3 ">
                            <h4 className="text-[11px] text-[#8D96A9] font-semibold">PLATFORM</h4>
                            <li onClick={() => navigate("how-it-works")} className="text-[11px] text-[#C5CBD9] font-medium cursor-pointer">How escrow works</li>
                            <li onClick={() => navigate("how-it-works")} className="text-[11px] text-[#C5CBD9] font-medium cursor-pointer">Project setup</li>
                            <li onClick={() => navigate("how-it-works")} className="text-[11px] text-[#C5CBD9] font-medium cursor-pointer">Dispute resolution</li>
                            <li onClick={() => navigate("how-it-works")} className="text-[11px] text-[#C5CBD9] font-medium cursor-pointer">Payment release</li>
                        </nav>
                        <nav className="w-37 h-auto list-none flex flex-col gap-3 ">
                            <h4 className="text-[11px] text-[#8D96A9] font-semibold">RESOURCES</h4>
                            <li onClick={() => navigate("home")} className="text-[11px] text-[#C5CBD9] font-medium cursor-pointer">Help Center</li>
                            <li onClick={() => navigate("home")} className="text-[11px] text-[#C5CBD9] font-medium cursor-pointer">Frequently asked questions</li>
                            <li onClick={() => navigate("contact")} className="text-[11px] text-[#C5CBD9] font-medium cursor-pointer">Contact</li>
                        </nav>
                        <nav className="w-37 h-auto list-none flex flex-col gap-3 ">
                            <h4 className="text-[11px] text-[#8D96A9] font-semibold">ACCOUNT</h4>
                            <li onClick={onLogin} className="text-[11px] text-[#C5CBD9] font-medium cursor-pointer">Log in</li>
                            <li onClick={onSignup} className="text-[11px] text-[#C5CBD9] font-medium cursor-pointer">Create an account</li>
                        </nav>
                    </Animate>
                </AnimateGroup>
                <AnimateGroup trigger="load" stagger={80} delay={200} variant="fade-up" className=" w-full h-auto flex justify-between items-center gap-3 flex-col sm:flex-row ">
                    <span className="text-[12px] text-[#C5CBD9] font-normal">© 2026 Lumbrr</span>
                    <Animate className="w-auto h-auto flex justify-center items-center gap-3">
                        <span onClick={() => navigate("privacy-policy")} className="cursor-pointer text-[12px] text-[#C5CBD9] font-normal">Privacy Policy</span>
                        <span onClick={() => navigate("terms-condition")} className="cursor-pointer text-[12px] text-[#C5CBD9] font-normal">Terms of Service</span>
                    </Animate>
                </AnimateGroup>
            </Animate>
        </footer>
    )
}

export default NewFooter