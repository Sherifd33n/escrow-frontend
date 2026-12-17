import HeroImage from "../assets/image/regBackImage.png"
import Animate, { AnimateGroup } from "./Animate"

const NewHero = ({navigate, onSignup}) =>{
    return(
        <div className="w-full h-auto min-h-200 bg-[#EEEFFF] flex justify-center items-center py-25">
            <div className="w-[90%] max-w-400 h-auto flex justify-between items-center gap-15 flex-col lg:flex-row ">
                <AnimateGroup trigger="load" stagger={120} variant="fade-up"  className="flex-col flex w-full lg:w-120 xl:w-150 gap-6 h-auto">
                    <Animate><span className="font-semibold text-[8px] sm:text-[10px] xl:text-[11px] text-[#4C3FF0]">
                        ESCROW FOR TECHNOLOGY SERVICES
                    </span></Animate>
                    <Animate><h1 className="font-outfit w-full h-auto leading-14 xl:leading-18 text-[30px] sm:text-[50px] xl:text-[65px] text-[#191C29] font-semibold">
                        The escrow infrastructure for technology services.
                    </h1></Animate>
                    <Animate><p className="font-outfit text-[14px] sm:text-[16px] xl:text-[18px] text-[#636878] font-medium w-full leading-6">
                        Hire specialists or deliver technical work with confidence. Keep payments in escrow until the agreed work is approved.
                    </p></Animate>
                    <div className="w-full h-auto flex justify-start items-center gap-3 ">
                        <Animate><button onClick={onSignup} className="cursor-pointer rounded-[10px] font-outfit bg-[#4C3FF0] hover:bg-[#3328d4] text-[#FFFFFF] flex justify-center items-center gap-2.5 px-6 h-13 w-auto font-semibold text-[10px] sm:text-[12px] xl:text-[14px]">
                            Start Project
                        </button></Animate>
                        <Animate><button onClick={() => navigate("how-it-works")} className="cursor-pointer font-outfit border border-solid border-[#BBBFD8] rounded-[10px] bg-transparent hover:bg-[#4C3FF0] text-[10px] sm:text-[12px] xl:text-[14px] font-semibold text-[#191C29] hover:text-[#FFFFFF] flex justify-center items-center gap-2.5 px-6 h-13 w-auto ">
                            See how it works 
                        </button></Animate>
                    </div>
                </AnimateGroup>
                <section className="flex-1 w-[calc(100%-60px)] sm:w-[calc(100%-100px)] md:max-w-1/2 flex justify-center items-center h-auto relative">
                    <Animate  variant="from-right" trigger="load" delay={300} className="w-full h-auto aspect-[2/2] rounded-[28px] overflow-hidden bg-black flex justify-center items-center">
                        <img src={HeroImage} alt="hero image" className="w-full h-full object-cover" />
                    </Animate>
                    <div className="absolute bottom-[-30px] sm:bottom-[-50px] left-[-30px] sm:left-[-50px] w-70 sm:w-80 h-38 rounded-[18px] flex flex-col gap-3 p-6 bg-white">
                        <div className="w-full h-auto flex justify-between items-center gap-4">
                            <span className="font-outfit font-semibold text-[8px] sm:text-[10px] text-[#636878]">
                                PAYMENT STATUS
                            </span>
                            <div className="font-outfit bg-[#DEFAA4] px-4 py-2 rounded-[20px] flex justify-center items-center overflow-hidden font-semibold text-[9px] sm:text-[11px] text-[#30441F] gap-2">
                                <div className="w-2.7 h-2.7 rounded-[12px] bg-[#30441F] "></div>
                                In escrow
                            </div>
                        </div>
                        <h4 className="font-outfit w-full font-semibold text-[14px] sm:text-[17px] text-[#191C29]">
                            Website development
                        </h4>
                        <p className="font-outfit w-full font-normal text-[10px] sm:text-[12px] text-[#636878]">
                            Payment held until work is approved
                        </p>
                    </div>
                </section>
            </div>
        </div>
    )
}


export default NewHero