import Animate, { AnimateGroup } from "../Animate"




const SeventhSection = ({title, desc, buttonText, buttonColor="#191C29", bg="#DEFAA4",navigate,location}) => {
    return (
        <div className="w-full h-auto py-17.5 flex justify-center items-center">
            <AnimateGroup stagger={90} variant="fade-up" className={`bg-[${bg}] w-[90%] max-w-400 h-auto min-h-60 rounded-[24px] py-20 px-12 box-border flex justify-between items-center flex-col sm:flex-row gap-5 sm:gap-10`}>

                <Animate className="w-full flex-1 h-auto flex flex-col gap-3 md:gap-5  ">
                    <h2 className="text-center sm:text-left font-outfit text-[25px] sm:text-[30px] md:text-[45px] text-[#191C29] font-semibold w-full leading-10 md:leading-13">
                        {title}
                    </h2>
                    <p className="text-center sm:text-left text-[11px] sm:text-[13px] md:text-[16px] font-normal font-outfit text-[#191C29] w-full leading-5 md:leading-6">
                        {desc}
                    </p>
                </Animate>

                <button onClick={()=>navigate(location)} style={{ backgroundColor: buttonColor }} className={` text-[#FFFFFF] text-[12px] sm:text-[14px] font-semibold font-outfit px-5 h-13.5 w-auto flex justify-center items-center gap-1.5 rounded-[10px]`}>
                    {buttonText}
                </button>
            </AnimateGroup>

        </div>
    )
}


export default SeventhSection