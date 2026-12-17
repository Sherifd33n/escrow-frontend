import ClientImage from "../../assets/image/regBackImage1.png"
import ProviderImage from "../../assets/image/provider.png"
import Animate, { AnimateGroup } from "../Animate";



const SERVICE_TAGS = [
  "Software development",
  "Mobile app development",
  "Website development",
  "Cybersecurity",
  "Cloud and DevOps",
  "UI/UX and product design",
  "AI development",
  "IT consulting",
  "Data analytics",
  "Technical documentation",
];


const FourthSection = () => {
    return (
        <div className="w-full h-auto py-17.5 flex justify-center items-center ">
            <div className="w-[90%] max-w-400 h-auto flex flex-col gap-10 ">
                <AnimateGroup stagger={70} variant="fade-up" className="flex flex-col w-full h-auto gap-3.5">
                    <Animate className="text-[#4C3FF0] text-[10px] sm:text-[12px] font-semibold font-outfit ">
                        TECHNOLOGY SERVICES
                    </Animate>
                    <Animate className="text-[30px] sm:text-[40px] md:text-[45px] text-[#191C29] font-outfit font-semibold w-full ">
                        One escrow for many kinds of work.
                    </Animate>
                    <Animate className="text-[#636878] text-[13px] sm:text-[16px] font-outfit font-normal w-full">
                        From building a product to keeping it secure, agree on what’s due and how it will be paid.
                    </Animate>
                </AnimateGroup>

                <AnimateGroup stagger={70} variant="fade-up" className="w-full h-auto flex justify-between items-stretch gap-6 flex-col md:flex-row  ">

                    <Animate className="w-full md:w-1/2 flex-1 rounded-[22px] flex flex-col bg-[#F8E9DB]  ">
                        <div className="w-full aspect-2/1.5 h-auto rounded-t-[22px] bg-black flex justify-center items-center overflow-hidden">
                            <img src={ClientImage} alt="client" className="w-full h-auto object-cover" />
                        </div>
                        <div className="w-full h-auto gap-2 px-7.5 py-6.5 flex flex-col ">
                            <span className="font-semibold text-[9px] sm:text-[11px] text-[#62574E] font-outfit">
                                FOR CLIENTS
                            </span>
                            <h4 className="font-outfit font-semibold text-[25px] sm:text-[30px] text-[#191C29] w-full leading-9">
                                Hire technical specialists
                            </h4>
                            <p className="text-[#535766] text-[13px] sm:text-[16px] font-outfit font-normal leading-6 w-full">
                                Fund the work upfront without paying the provider before you approve it.
                            </p>
                        </div>
                    </Animate>

                    <Animate className="w-full md:w-1/2 flex-1 rounded-[22px] flex flex-col bg-[#EBE8FE]  ">
                        <div className="w-full aspect-2/1.5 h-auto rounded-t-[22px] bg-black flex justify-center items-center overflow-hidden">
                            <img src={ProviderImage} alt="provider"  className="w-full h-full object-cover" />
                        </div>
                        <div className="w-full h-auto gap-2 px-7.5 py-6.5 flex flex-col ">
                            <span className="font-semibold text-[9px] sm:text-[11px] text-[#62574E] font-outfit">
                                FOR PROVIDERS
                            </span>
                            <h4 className="font-outfit font-semibold text-[25px] sm:text-[30px] text-[#191C29] w-full leading-9">
                                Deliver work with confidence
                            </h4>
                            <p className="text-[#535766] text-[13px] sm:text-[16px] font-outfit font-normal leading-6 w-full">
                                Start with funded escrow and a written record of what you’re expected to deliver.
                            </p>
                        </div>
                    </Animate>

                </AnimateGroup>

                <div className="w-full h-auto flex justify-center items-center ">
                    <AnimateGroup stagger={70} variant="fade-up"  className="w-full max-w-200 h-auto flex flex-wrap gap-2 justify-center items-center">
                        {SERVICE_TAGS.map((tag) => (
                        <Animate key={tag} className="px-3.5 py-2 rounded-[20px] bg-[#F4F5F8] flex justify-center items-center font-semibold text-[10px] sm:text-[12px] text-[#545969] font-outfit">
                            {tag}
                        </Animate>
                        ))}
                    </AnimateGroup>
                </div>
            </div>
        </div>
    )
}

export default FourthSection