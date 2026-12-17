import Animate, { AnimateGroup } from "../Animate";

const ESCROW_STEPS = [
    {
        step: "01",
        title: "Project creation",
        description: "Define the scope and invite your provider.",
        highlighted: false,
    },
    {
        step: "02",
        title: "Contract generation",
        description: "Document the milestones and terms.",
        highlighted: false,
    },
    {
        step: "03",
        title: "Escrow funding",
        description: "The client deposits the agreed amount.",
        highlighted: false,
    },
    {
        step: "04",
        title: "Project execution",
        description: "The provider works against the agreement.",
        highlighted: false,
    },
    {
        step: "05",
        title: "Deliverable submission",
        description: "Submit the completed work for review.",
        highlighted: false,
    },
    {
        step: "06",
        title: "AI audit",
        description: "Check the work against the agreed scope.",
        highlighted: false,
    },
    {
        step: "07",
        title: "Approval or revision",
        description: "The client approves or requests changes.",
        highlighted: false,
    },
    {
        step: "08",
        title: "Payment release",
        description: "Approved funds go to the provider.",
        highlighted: false,
    },
    {
        step: "09",
        title: "Dispute resolution",
        description: "Resolve disagreements with evidence.",
        highlighted: true,
    },
];

const ThirdSection = () => {
    return (
        <div className="w-full h-auto py-17.5 flex justify-center items-center ">
            <div className="w-[90%] max-w-400 h-auto flex flex-col gap-10 ">
                <div className="flex flex-col w-full h-auto gap-3.5">
                    <span className="text-[#4C3FF0] text-[10px] sm:text-[12px] font-semibold font-outfit ">
                        HOW ESCROW WORKS
                    </span>
                    <h2 className="text-[30px] sm:text-[40px] md:text-[45px] text-[#191C29] font-outfit font-semibold w-full ">
                        From agreement to payout.
                    </h2>
                    <p className="text-[#636878] text-[13px] sm:text-[16px] font-outfit font-normal w-full">
                        Clients fund the escrow, specialists deliver the work, and Lumbrr releases payment after approval.
                    </p>
                </div>

                <AnimateGroup stagger={90} variant="fade-up" className="w-full h-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 ">
                    {ESCROW_STEPS.map(({ step, title, description, highlighted }) => (
                        <Animate
                            key={step}
                            className={`h-45 w-auto rounded-[16px] p-6 gap-4 flex flex-col justify-center items-start ${highlighted ? "bg-[#EEF6DF]" : "bg-[#F5F6FB]"
                                }`}
                        >
                            <div
                                className={`rounded-[6px] px-2.5 py-1 text-[9px] sm:text-[11px] font-semibold font-outfit ${highlighted
                                        ? "bg-[#DDF0B8] text-[#4E7A14]"
                                        : "bg-[#E6E4FE] text-[#4C3FF0]"
                                    }`}
                            >
                                {step}
                            </div>
                            <h4 className="text-[15px] sm:text-[18px] text-[#191C29] font-outfit font-medium w-full">
                                {title}
                            </h4>
                            <p className="text-[#636878] text-[12px] sm:text-[14px] font-normal font-outfit w-full">
                                {description}
                            </p>
                        </Animate>
                    ))}
                </AnimateGroup>
            </div>
        </div>
    )
}


export default ThirdSection