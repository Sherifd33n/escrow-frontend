import { useState } from "react";
import Animate, { AnimateGroup } from "../Animate";

const FAQS = [
    {
        q: "What makes Lumbrr different from regular escrow?",
        a: "Lumbrr combines escrow with AI-assisted dispute resolution, with manual review available when needed.",
    },
    {
        q: "Can projects have multiple milestones?",
        a: "Yes. You can split a project into as many milestones as you need, each with its own amount and deadline. Funds for a milestone are released only after the client approves that milestone, so both sides stay protected throughout the project.",
    },
    {
        q: "Is there a subscription required?",
        a: "No. You can create an account and start a project without a monthly plan. You only pay a service fee on transactions made through the platform.",
    },
    {
        q: "How are escrow funds protected?",
        a: "When a client funds a project, the money is held securely in escrow instead of going straight to the service provider. It stays locked until the agreed work is delivered and approved, or until a dispute is resolved.",
    },
    {
        q: "What are the nine steps of the escrow workflow?",
        a: "1. Create the project. 2. Agree on the terms and milestones. 3. The client funds the escrow. 4. Funds are held securely. 5. The provider starts work. 6. The provider submits the delivery. 7. The client reviews it. 8. The client approves, or raises a dispute. 9. Funds are released to the provider.",
    },
];


const FaqItem = ({ id, q, a, open, onToggle }) => {
    return (
        <div
            className={` w-full border-b border-solid border-[#E6E8EF] last:border-b-0 transition-colors duration-200 ${open ? "bg-[#F0EEFF]" : "bg-white hover:bg-[#FAFAFD]"
                }`}
        >
            <h3 className="m-0">
                <button
                    type="button"
                    id={`faq-btn-${id}`}
                    aria-expanded={open}
                    aria-controls={`faq-panel-${id}`}
                    onClick={onToggle}
                    className="w-full flex justify-between items-center gap-2.5 sm:gap-4 px-6 py-5 text-left bg-transparent border-none cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#4C3FF0]"
                >
                    <span
                        className={`font-outfit font-semibold text-[13px] sm:text-[16px] leading-6 transition-colors duration-200 ${open ? "text-[#4C3FF0]" : "text-[#191C29]"
                            }`}
                    >
                        {q}
                    </span>

                    {/* plus / minus icon: the vertical bar rotates away when open */}
                    <span
                        aria-hidden="true"
                        className="relative shrink-0 w-3 h-3 text-[#4C3FF0]"
                    >
                        <span className="absolute left-0 top-1/2 w-full h-[1.5px] -translate-y-1/2 bg-current rounded-full" />
                        <span
                            className={`absolute top-0 left-1/2 h-full w-[1.5px] -translate-x-1/2 bg-current rounded-full transition-transform duration-300 ${open ? "rotate-90 opacity-0" : "rotate-0 opacity-100"
                                }`}
                        />
                    </span>
                </button>
            </h3>

            {/* grid-rows trick animates height without needing to measure it */}
            <div
                id={`faq-panel-${id}`}
                role="region"
                aria-labelledby={`faq-btn-${id}`}
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
            >
                <div className="overflow-hidden">
                    <p className="px-6 pb-5 m-0 font-outfit font-normal text-[12px] sm:text-[14px] leading-6 text-[#636878] max-w-[56ch]">
                        {a}
                    </p>
                </div>
            </div>
        </div>
    );
};


const SixthSection = () => {

    const [openIndex, setOpenIndex] = useState(0);

    const toggle = (i) => setOpenIndex((cur) => (cur === i ? null : i));
    return (
        <div className="w-full h-auto py-17.5 flex justify-center items-center ">
            <div className="w-[90%] max-w-400 h-auto flex justify-between items-start gap-10 flex-col md:flex-row ">
                <AnimateGroup stagger={70} variant="fade-up" className="w-full sm:w-100 h-auto flex flex-col gap-3.5 ">
                    <Animate className="text-[#4C3FF0] text-[10px] sm:text-[12px] font-semibold font-outfit ">
                        QUESTIONS & ANSWERS
                    </Animate>
                    <Animate className="text-[25px] sm:text-[35px] lg:text-[45px] text-[#191C29] font-outfit font-semibold w-full leading-12 lg:leading-14 ">
                        Frequently asked questions
                    </Animate>
                    <Animate className="text-[#636878] text-[12px] sm:text-[14px] lg:text-[16px] font-outfit font-normal w-full">
                        Can’t find the answer here? Visit the Help Center.
                    </Animate>
                </AnimateGroup>


                <AnimateGroup stagger={70} variant="fade-up" className=" w-full lg:flex-1  h-auto flex flex-col">
                    {FAQS.map((item, i) => (
                        <Animate key={item.q}>
                            <FaqItem
                                key={item.q}
                                id={i}
                                q={item.q}
                                a={item.a}
                                open={openIndex === i}
                                onToggle={() => toggle(i)}
                            />
                        </Animate>
                    ))}
                </AnimateGroup>
            </div>

        </div>
    )
}


export default SixthSection