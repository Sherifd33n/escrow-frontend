import Animate, { AnimateGroup } from "../Animate";

const DISPUTE_STEPS = [
  {
    step: "01",
    title: "Dispute opened",
  },
  {
    step: "02",
    title: "Evidence reviewed",
  },
  {
    step: "03",
    title: "Scope matched",
  },
  {
    step: "04",
    title: "AI assessment",
  },
  {
    step: "05",
    title: "Resolution",
  },
];

const FifthSection = () => {
    return (
        <div className="w-full h-auto py-17.5 flex justify-center items-center bg-[#171A23]">
            <div className="w-[90%] max-w-400 h-auto flex flex-col gap-10 ">
                <AnimateGroup stagger={70} variant="fade-up" className="flex flex-col w-full max-w-200 h-auto gap-3.5">
                    <Animate className="text-[#C0BAFF] text-[10px] sm:text-[12px] font-semibold font-outfit ">
                        DISPUTE RESOLUTION
                    </Animate>
                    <Animate className=" text-[30px] sm:text-[40px] md:text-[45px] text-[#FFFFFF] font-outfit font-semibold w-full ">
                        When work is disputed, the evidence speaks.
                    </Animate>
                    <Animate className="text-[#B6BDCF] text-[13px] sm:text-[16px] font-outfit font-normal w-full">
                        Lumbrr compares the agreement, work submitted and supporting evidence. Cases that need a closer look can go to manual review.
                    </Animate>
                </AnimateGroup>

                <AnimateGroup stagger={70} variant="fade-up" className="w-full h-auto grid grid-cols-[repeat(auto-fit,minmax(215px,1fr))] gap-3 ">
                    {DISPUTE_STEPS.map(({ step, title }) => (
                    <Animate key={step} className="h-30 box-border gap-2.5 px-5.5 pt-5.5 pb-3.5 flex flex-col rounded-[14px] bg-[#252934]">
                        <span className="text-[#B6ADF9] text-[9px] sm:text-[11px] font-semibold font-outfit">
                            {step}
                        </span>
                        <h5 className="font-outfit font-semibold text-[13px] sm:text-[16px] text-[#FFFFFF]">
                            {title}
                        </h5>
                    </Animate>
                    ))}
                </AnimateGroup>


                <AnimateGroup stagger={70} variant="fade-up" className="w-full h-auto flex justify-between items-start overflow-hidden gap-3.5 flex-col md:flex-row">
                    <Animate className="w-full md:w-1/2 h-24 box-border gap-1.5 px-5.5 py-5 flex flex-col rounded-[14px] border border-solid border-[#3C414F]">
                        <h4 className="font-outfit font-semibold text-[13px] sm:text-[15px] text-[#FFFFFF] w-full ">
                            AI-assisted review
                        </h4>
                        <p className="font-outfit font-normal text-[11px] sm:text-[13px] text-[#B6BDCF] w-full">
                            Compares the submitted work to the agreed project terms.
                        </p>
                    </Animate>
                    <Animate className="w-full md:w-1/2 h-24 box-border gap-1.5 px-5.5 py-5 flex flex-col rounded-[14px] border border-solid border-[#3C414F]">
                        <h4 className="font-outfit font-semibold text-[13px] sm:text-[15px] text-[#FFFFFF] w-full ">
                            Manual review
                        </h4>
                        <p className="font-outfit font-normal text-[11px] sm:text-[13px] text-[#B6BDCF] w-full">
                            Handles cases that require a human to review the evidence.
                        </p>
                    </Animate>
                </AnimateGroup>
            </div>

        </div>
    )
}

export default FifthSection