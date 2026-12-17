``
import { useState } from "react";
import Header from "../components/Header";
import NewFooter from "../components/NewFooter";
import ContactImage from "../assets/image/regBackImage1.png"
import { contactApi } from "../utils/api";


export default function ContactPage({ navigate, user, onLogout }) {
    const handleSignup = () => navigate("signup");
    const handleLogin = () => navigate("login");
    const [status, setStatus] = useState({ type: "idle", message: "" });


    const handleSubmit = async (e) => {
        e.preventDefault();
        const form = e.currentTarget; // grab it before the await
        setStatus({ type: "loading", message: "" });

        const { data, error } = await contactApi.send(
            Object.fromEntries(new FormData(form))
        );

        if (error) {
            setStatus({ type: "error", message: error });
            return;
        }

        form.reset();
        setStatus({ type: "success", message: data.message });
    };

    return (
        <>
            <Header
                onLogin={handleLogin}
                onSignup={handleSignup}
                navigate={navigate}
                user={user}
                onLogout={onLogout}
            />
            <div className="w-full h-80 bg-[#EEEFFF] flex justify-center items-center">
                <div className="w-[90%] max-w-400 h-auto flex flex-col gap-5 items-center lg:items-start ">
                    <span className=" font-outfit text-[10px] sm:text-[12px] text-[#4C3FF0] font-semibold ">
                        CONTACT LUMBRR
                    </span>
                    <div className=" font-outfit w-full h-auto flex justify-between items-center flex-col  lg:flex-row gap-5">
                        <h1 className="font-outfit text-[30px] sm:text-[50px] md:text-[70px] font-semibold text-[#191C29] w-auto">
                            How can we help?
                        </h1>
                        <p className="font-outfit text-center lg:text-left w-full lg:w-90 h-auto leading-7 text-[12px] sm:text-[14px] sm:text-[18px] text-[#636878] font-normal">
                            Questions about an escrow, a project, or getting started? Tell us what you need help with.
                        </p>
                    </div>
                </div>
            </div>




            <div className="w-full h-auto py-25 flex justify-center items-center bg-[#FFFFFF] ">
                <div className="w-[90%] max-w-400 h-auto flex justify-between items-start gap-10 flex-col lg:flex-row">
                    <section className="w-full lg:w-100 h-auto flex flex-col rounded-[22px] bg-[#F8E9DB] overflow-hidden">
                        <div className="w-full aspect-2/1.5 rounded-t-[22px] bg-[#000000] flex justify-center items-center overflow-hidden">
                            <img src={ContactImage} alt="contact image " className="w-full h-full object-cover " />
                        </div>
                        <div className="w-full h-auto box-border p-8 flex flex-col gap-4  ">
                            <span className="font-outfit text-[9px] sm:text-[11px] text-[#706356] font-semibold">
                                LOOKING FOR A QUICK ANSWER?
                            </span>
                            <h3 className="font-outfit text-[20px] sm:text-[25px] text-[#191C29] font-semibold w-full">
                                Visit the Help Center
                            </h3>
                            <p className=" font-outfit text-[13px] sm:text-[15px] text-[#6F625A] font-normal w-full leading-7">
                                Find guidance on funding a project, approving work, and resolving a dispute.
                            </p>
                            <span className="font-outfit text-[#4C3FF0] text-[13px] sm:text-[15px] font-semibold flex justify-start items-center gap-1">
                                Explore help articles  ↗
                            </span>
                        </div>
                    </section>


                    <section className=" w-full lg:w-auto flex-1 flex justify-center items-center h-auto p-9 gap-5.5 rounded-[22px] bg-[#F6F7FB] ">
                        <div className="flex flex-col gap-5.5 w-full h-auto ">
                            <div className="w-full h-auto flex flex-col gap-1">
                                <h2 className="font-outfit text-[25px] sm:text-[30px] text-[#191C29] font-semibold  w-full">
                                    Send us a message
                                </h2>
                                <p className="font-outfit text-[#747B8B] text-[12px] sm:text-[14px] font-normal w-full">
                                    Fields marked * are required.
                                </p>
                            </div>

                            <form onSubmit={handleSubmit} className="w-full h-auto flex flex-col gap-5.5 ">
                                <div className="w-full h-auto flex justify-between items-start gap-2.5 box-border">
                                    <div className="w-1/2 flex-1 h-auto flex flex-col gap-2.5  ">
                                        <label htmlFor="first_name" className="font-outfit font-semibold text-[#303747] text-[12px] sm:text-[14px] ">First Name*</label>
                                        <input type="text" name="first_name" id="first_name" placeholder="First name" required maxLength={100} className="font-outfit px-3 w-full h-13 rounded-[10px] bg-[#FFFFFF] border border-solid border-[#DBDEE8] text-[13px] sm:text-[15px] text-[#303747] font-medium box-border outline-none" />
                                    </div>
                                    <div className="w-1/2 flex-1 h-auto flex flex-col gap-2.5  ">
                                        <label htmlFor="last_name" className="font-outfit font-semibold text-[#303747] text-[12px] sm:text-[14px] ">Last name *</label>
                                        <input type="text" name="last_name" id="last_name" placeholder="Last name" required maxLength={100} className="font-outfit px-3 w-full h-13 rounded-[10px] bg-[#FFFFFF] border border-solid border-[#DBDEE8] text-[13px] sm:text-[15px] text-[#303747] font-medium box-border outline-none" />
                                    </div>
                                </div>

                                <div className="w-full flex-1 h-auto flex flex-col gap-2.5  ">
                                    <label htmlFor="email" className="font-semibold text-[#303747] text-[12px] sm:text-[14px] font-outfit ">Email address *</label>
                                    <input type="email" name="email" id="email" placeholder="you@example.com" required maxLength={254} className="font-outfit px-3 w-full h-13 rounded-[10px] bg-[#FFFFFF] border border-solid border-[#DBDEE8] text-[13px] sm:text-[15px] text-[#303747] font-medium box-border outline-none" />
                                </div>

                                <div className="w-full flex-1 h-auto flex flex-col gap-2.5  ">
                                    <label htmlFor="topic" className="font-semibold text-[#303747] text-[12px] sm:text-[14px] font-outfit ">What do you need help with? *</label>
                                    <input type="text" name="topic" id="topic" placeholder="Enter a topic" required maxLength={150} className="font-outfit px-3 w-full h-13 rounded-[10px] bg-[#FFFFFF] border border-solid border-[#DBDEE8] text-[13px] sm:text-[15px] text-[#303747] font-medium box-border outline-none" />
                                </div>
                                <div className="w-full flex-1 h-auto flex flex-col gap-2.5  ">
                                    <label htmlFor="message" className="font-semibold text-[#303747] text-[12px] sm:text-[14px] font-outfit">Message *</label>
                                    <textarea type="text" name="message" id="message" required maxLength={5000} placeholder="Tell us a little about what happened…" className="font-outfit p-3  w-full h-35 rounded-[10px] bg-[#FFFFFF] border border-solid border-[#DBDEE8] text-[13px] sm:text-[15px] text-[#303747] font-medium box-border outline-none" ></textarea>
                                </div>

                                <p className="font-outfit text-[10px] sm:text-[12px] text-[#191C29] font-normal w-full leading-5">
                                    For your security, don’t include passwords or payment details.
                                </p>

                                <input
                                    type="text"
                                    name="website"
                                    tabIndex={-1}
                                    autoComplete="off"
                                    aria-hidden="true"
                                    className="absolute left-[-9999px]"
                                />


                                <div className="w-full h-auto flex flex-col gap-2.5 ">
                                    {status.message && (
                                        <p
                                            role="status"
                                            className={`font-outfit text-[13px] ${status.type === "success" ? "text-green-600" : "text-red-600"
                                                }`}
                                        >
                                            {status.message}
                                        </p>
                                    )}
                                    <button type="submit" disabled={status.type === "loading"} className=" disabled:opacity-60 font-outfit self-start h-13 rounded-[10px] justify-center items-center gap-1.5 w-auto px-6 bg-[#4C3FF0] text-[#FFFFFF] text-[12px] sm:text-[14px] font-semibold">
                                        {status.type === "loading" ? "Sending…" : "Send message →"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </section>
                </div>
            </div>



            <NewFooter
                onLogin={handleLogin}
                onSignup={handleSignup}
                navigate={navigate}
            />

        </>
    );
}
