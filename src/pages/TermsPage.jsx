import Animate, { AnimateGroup } from "../components/Animate";
import Header from "../components/Header";
import NewFooter from "../components/NewFooter";
import TermsSection from "../components/TermsSection";





export default function TermsPage({ navigate, user, onLogout }) {
    const handleSignup = () => navigate("signup");
    const handleLogin = () => navigate("login");
    return (
        <>
            <Header
                onLogin={handleLogin}
                onSignup={handleSignup}
                navigate={navigate}
                user={user}
                onLogout={onLogout}
            />

            <div className="w-full h-auto flex justify-center items-center py-20 bg-[#EEEFFF]">
                <AnimateGroup stagger={70} variant="fade-up" className="max-w-160 w-[90%] h-auto flex flex-col justify-center items-center gap-3 ">
                    <Animate className=" font-outfit text-[10px] sm:text-[12px] text-[#4C3FF0] font-bold">
                        LEGAL
                    </Animate>
                    <Animate className=" font-outfit text-[35px] sm:text-[60px] text-[#191C29] font-semibold w-full text-center">
                        Terms of Service
                    </Animate>
                    <Animate className="font-outfit w-full text-center leading-7 text-[13px] sm:text-[16px] text-[#636878] font-normal">
                        The terms for setting up projects, funding escrow, and working with clients or service providers on Lumbrr.
                    </Animate>
                    <Animate className="w-full flex justify-center items-center flex-wrap gap-3 h-auto ">
                        <div className="bg-[#FFFFFF] h-11 gap-2 px-4 flex justify-center items-center rounded-[8px] border border-solid border-[#E4E5EF] text-[14px] text-[#191C29] font-semibold ">
                            <span className="font-outfit text-[10px] sm:text-[12px] text-[#4C3FF0] font-bold">LEGAL REVIEW</span>
                        </div>
                    </Animate>
                </AnimateGroup>
            </div>



            <TermsSection navigate={navigate} />


            <NewFooter
                onLogin={handleLogin}
                onSignup={handleSignup}
                navigate={navigate}
            />
        </>

    );
}