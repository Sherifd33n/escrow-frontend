import Logo from "../../src/assets/image/logo.png"
import LogoBlue from "../../src/assets/image/logoBlue.png"
import RegImage from "../../src/assets/image/regBackImage.png"
import Animate, { AnimateGroup } from "./Animate"

const AuthContain = ({ headInfo, headSecInfo, title, desc, children, navigate, Image }) => {
    return (
        <Animate variant="zoom-in" trigger="load" className="w-full h-screen min-h-225 box-border flex justify-between items-center gap-4 bg-[#F4F5F9] relative overflow-hidden p-5 ">

            <AnimateGroup trigger="load" stagger={80} delay={200} variant="fade-up" className="w-110 xl:w-140 h-full relative rounded-[24px] overflow-hidden hidden lg:flex justify-center items-center ">

                <div className="w-full h-full z-3 relative flex justify-center items-end inset-0 bg-gradient-to-b from-[#000000]/0 from-55% via-[#000000]/70 via-75% to-[#000000]/95 ">


                    <Animate className="w-[80%] h-auto flex flex-col gap-6 relative bottom-20  ">
                        <h2 className="w-full h-auto font-outfit text-[35px] xl:text-[45px] text-white font-medium leading-14 ">
                            {headInfo}
                            {headSecInfo && <><br /> {headSecInfo}</>}
                        </h2>
                        <div className="w-full h-auto flex justify-between items-end gap-5">
                            <div className="w-auto h-auto flex justify-center items-start gap-1.5">
                                <span onClick={() => navigate("contact")} className="text-[12px] text-[#D2D6E3] font-medium font-outfit ">Help Center</span>
                                <span onClick={() => navigate("terms-condition")} className="text-[12px] text-[#D2D6E3] font-medium font-outfit ">Terms of Service</span>
                                <span onClick={() => navigate("privacy-policy")} className="text-[12px] text-[#D2D6E3] font-medium font-outfit "> Privacy</span>
                            </div>
                            <div className="h-auto w-auto ">
                                <img src={Logo} alt="Logo" onClick={() => navigate("home")} className="h-9 w-auto cursor-pointer" />
                            </div>
                        </div>
                    </Animate>

                </div>

                <img src={Image} alt="background image"  className="absolute w-full h-full object-cover z-1 " />


            </AnimateGroup>


            <AnimateGroup trigger="load" stagger={80} delay={200} variant="fade-up" className="flex-1 flex h-full rounded-[20px] justify-center items-center overflow-hidden bg-white">

                <div className="w-[85%] sm:w-100 h-auto overflow-hidden flex flex-col gap-5 ">
                    <div className="w-full h-auto ">
                        <img src={LogoBlue} alt="Logo" onClick={() => navigate("home")} className="h-10 block lg:hidden cursor-pointer" />
                    </div>
                    <div className="w-full h-auto ">
                        <h1 className="text-[30px] sm:text-[40px] text-[#191C29] font-semibold font-outfit w-full leading-">
                            {title}
                        </h1>
                        {desc &&
                            <p className="text-[#7A8191] text-[12px] sm:text-[14px] font-normal">
                                {desc}
                            </p>
                        }
                    </div>


                    {children}


                </div>

            </AnimateGroup>
        </Animate>
    )
}


export default AuthContain