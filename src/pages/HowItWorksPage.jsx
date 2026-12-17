import Animate, { AnimateGroup } from "../components/Animate";
import DescriptSection from "../components/DescriptSection";
import Header from "../components/Header";
import SeventhSection from "../components/home/SeventhSection";
import NewFooter from "../components/NewFooter";


export default function HowItWorksPage({ navigate, user, onLogout }) {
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
                    <Animate className="font-outfit text-[10px] sm:text-[12px] text-[#4C3FF0] font-bold">
                        THE LUMBRR GUIDE
                    </Animate>
                    <Animate className="font-outfit text-[35px] sm:text-[60px] text-[#191C29] font-semibold w-full text-center">
                        How escrow works
                    </Animate>
                    <Animate className="font-outfit w-full text-center leading-7 text-[13px] sm:text-[16px] text-[#636878] font-normal">
                        Agree on the work, fund the escrow, and release payment once the work is approved.
                    </Animate>
                    <Animate className="w-full flex justify-center items-center flex-wrap gap-3 h-auto ">
                        <div className="font-outfit bg-[#FFFFFF] h-11 gap-2 px-4 flex justify-center items-center rounded-[8px] border border-solid border-[#E4E5EF] text-[12px] sm:text-[14px] text-[#191C29] font-semibold ">
                            <span className="text-[10px] sm:text-[12px] text-[#4C3FF0] font-bold font-outfit">01</span>Project setup
                        </div>
                        <div className="font-outfit bg-[#FFFFFF] h-11 gap-2 px-4 flex justify-center items-center rounded-[8px] border border-solid border-[#E4E5EF] text-[12px] sm:text-[14px] text-[#191C29] font-semibold ">
                            <span className="font-outfit text-[10px] sm:text-[12px] text-[#4C3FF0] font-bold">02</span>Dispute resolution
                        </div>
                        <div className="font-outfit bg-[#FFFFFF] h-11 gap-2 px-4 flex justify-center items-center rounded-[8px] border border-solid border-[#E4E5EF] text-[12px] sm:text-[14px] text-[#191C29] font-semibold ">
                            <span className="font-outfit text-[10px] sm:text-[12px] text-[#4C3FF0] font-bold">03</span>Payment release
                        </div>
                    </Animate>
                </AnimateGroup>
            </div>




            <DescriptSection
                subhead="01 / BEFORE WORK STARTS"
                title="Project setup"
                desc="Agree on what’s included and how much it costs before the provider starts work."
                list={[
                    { text: "Define the scope", details: "List the deliverables, invite your provider, and agree on the project terms." },
                    { text: "Document the milestones", details: "Record what needs to be delivered and what the client will review." },
                    { text: "Fund the escrow", details: "The client deposits the agreed amount. It stays in escrow until the work is approved." }
                ]}
            />


            <DescriptSection
                subhead="02 / IF THERE’S A DISAGREEMENT"
                title="Dispute resolution"
                desc="If the client and provider disagree about the work, the review starts with what they agreed to."
                list={[
                    { text: "Open a dispute", details: "Explain what’s in dispute and share the supporting evidence." },
                    { text: "Compare the work to the agreement", details: "Lumbrr’s AI-assisted review compares the submitted work and evidence with the agreed scope." },
                    { text: "Use manual review when needed", details: "Cases that need a closer look can be reviewed by a person." }
                ]}
                light={false}
                bg="#171A23"
            />
            <DescriptSection
                subhead="03 / WHEN THE WORK IS READY"
                title="Payment release"
                desc="The client reviews the deliverables before the provider receives the approved funds."
                list={[
                    { text: "Submit the deliverables", details: "The provider shares the completed work for review." },
                    { text: "Approve or request changes", details: "The client checks the work against the agreement and requests revisions if needed." },
                    { text: "Release the payment", details: "After the client approves the work, Lumbrr releases the approved funds to the provider." }
                ]}
                bg="#F7F7FD"
            />



            <SeventhSection
                title="Questions about a project?"
                desc="Get help with project setup, a dispute, or an escrow payment."
                buttonText="Contact Lumbrr  →"
                buttonColor="#4C3FF0"
                bg="#EEEFFF"
                navigate={navigate}
                location="contact"
            />



            <NewFooter
                onLogin={handleLogin}
                onSignup={handleSignup}
                navigate={navigate}
            />

        </>
    );
}
