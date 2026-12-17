import Animate, { AnimateGroup } from "../Animate"



const SecondSection = () => {
    return (
        <div className="w-full h-auto py-17.5 flex justify-center items-center">
            <AnimateGroup stagger={90} variant="fade-up" className="bg-[#E8EDFF] w-[90%] max-w-400 h-auto min-h-100 rounded-[24px] py-15 sm:py-20 px-5 sm:px-12 box-border flex justify-between items-center flex-col lg:flex-row gap-10">

                <Animate className="w-full lg:w-110 h-auto flex flex-col gap-5  ">
                    <span className="font-outfit text-[10px] sm:text-[12px] text-[#4C3FF0] font-semibold">
                        START AN ESCROW
                    </span>
                    <h2 className="font-outfit text-[25px] sm:text-[35px] md:text-[40px] lg:text-[45px] text-[#191C29] font-semibold w-full leading-9 sm:leading-13">
                        Protect your next technology project.
                    </h2>
                    <p className="text-[13px] sm:text-[16px] font-normal font-outfit text-[#636878] w-full leading-6">
                        Set the terms, define the work and move forward with a shared record of what was agreed.
                    </p>
                </Animate>

                <Animate className="box-border w-full  flex-1 lg:max-w-1/2 rounded-[18px] p-6.5 bg-[#FFFFFF] flex flex-col gap-4 ">
                    <div className="w-full h-auto flex justify-between items-center gap-4 ">
                        <h4 className="text-[11px] sm:text-[14px] lg:text-[17px] text-[#191C29] font-semibold font-outfit ">
                            Set up an escrow
                        </h4>
                        <div className="text-[7px] sm:text-[9px] lg:text-[11px] text-[#4C3FF0] font-semibold font-outfit px-3 py-2 bg-[#F0F1FC] rounded-[20px] ">
                            PROJECT DETAILS
                        </div>
                    </div>
                    <div className="w-full h-auto flex justify-between items-start gap-2.5 ">
                        <div className="flex-1 flex flex-col w-1/2 gap-1.5">
                            <span className="font-outfit font-semibold text-[#636878] text-[6px] sm:text-[8px] lg:text-[10px]">WHO ARE YOU?</span>
                            <div className="bg-[#F7F8FC] rounded-[6px] border border-solid border-[#E0E2EB] w-full px-3 h-10 flex justify-start items-center gap-3 font-semibold font-outfit text-[#191C29] text-[7px] sm:text-[9px] lg:text-[12px] ">
                                Client <span>∨</span>
                            </div>
                        </div>
                        <div className="flex-1 flex flex-col w-1/2 gap-1.5">
                            <span className="font-outfit font-semibold text-[#636878] text-[6px] sm:text-[8px] lg:text-[10px]">PROJECT TYPE</span>
                            <div className="bg-[#F7F8FC] rounded-[6px] border border-solid border-[#E0E2EB] w-full px-3 h-10 flex justify-start items-center gap-3 font-semibold font-outfit text-[#191C29] text-[7px] sm:text-[9px] lg:text-[12px] ">
                                Software Development <span>∨</span>
                            </div>
                        </div>
                    </div>
                    <div className="flex-1 flex flex-col w-full gap-1.5">
                        <span className="font-outfit font-semibold text-[#636878] text-[6px] sm:text-[8px] lg:text-[10px]">PROJECT VALUE</span>
                        <div className="bg-[#F7F8FC] rounded-[6px] border border-solid border-[#E0E2EB] w-full px-3 h-10 flex justify-between items-center gap-3 font-semibold font-outfit text-[#636878] text-[7px] sm:text-[9px] lg:text-[12px] ">
                            Enter amount <span className="text-[#191C29] font-semibold font-outfit">USD ∨</span>
                        </div>
                    </div>
                    <button className="w-full h-10 rounded-[8px] px-5 flex justify-center items-center gap-2 font-semibold font-outfit text-[9px] sm:text-[11px] lg:text-[14px] text-[#FFFFFF] bg-[#4C3FF0] ">
                        Protect my payment  →
                    </button>
                </Animate>

            </AnimateGroup>
        </div>
    )
}


export default SecondSection