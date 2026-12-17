import Animate, { AnimateGroup } from "./Animate"




const DescriptSection = ({ subhead, title, desc, list = [], bg = "#FFFFFF", light = true }) => {
    return (
        <div className={`w-full h-auto flex justify-center items-center py-25 bg-[${bg}] `}>
            <AnimateGroup stagger={90} variant="fade-up" className="w-[90%] max-w-400 h-auto flex justify-between items-start flex-col md:flex-row gap-15">
                <Animate className="w-full sm:w-100 h-auto flex flex-col gap-3 ">
                    <span className={`font-outfit text-[10px] sm:text-[12px] ${light ? "text-[#4C3FF0]" : "text-[#C1BAFF]"} font-bold`}>
                        {subhead}
                    </span>
                    <h2 className={`font-outfit text-[30px] sm:text-[45px] ${light ? "text-[#191C29]" : "text-[#FFFFFF]"} font-bold w-full`}>
                        {title}
                    </h2>
                    <p className={`font-outfit text-[13px] sm:text-[16px] ${light ? "text-[#636878]" : "text-[#B6BDCF]"} font-normal leading-6 w-full`}>
                        {desc}
                    </p>
                </Animate>

                <Animate className="flex-1 flex flex-col list-none gap-2.5 h-auto  ">
                    {list.length > 1 ? list.map((item, index) => {
                        return (
                            < li key={index} className={`w-full p-4.5 h-auto flex justify-between items-start gap-4 border border-solid rounded-[12px] ${light ? "bg-[#FFFFFF] border-[#E4E5EF]" : "bg-[#222532] border-[#3A3D51]"} `} >
                                <div className={`font-outfit w-6 sm:w-8 h-6 sm:h-8 rounded-[6px] sm:rounded-[8px] flex justify-center items-center font-semibold text-[10px] sm:text-[12px] ${light ? "text-[#4C3FF0] bg-[#EEEFFF]" : "text-[#C1BAFF] bg-[#343055]"}`}>{index + 1}</div>
                                <h3 className={`font-outfit text-[15px] sm:text-[18px] ${light ? "text-[#191C29]" : "text-[#FFFFFF]"} font-semibold w-full leading-7.5`}>
                                    {item.text}
                                    <span className={`font-outfit block text-[12px] sm:text-[15px] ${light ? "text-[#636878]" : "text-[#C1C7D7]"} font-normal leading-6`}>
                                        {item.details}
                                    </span>
                                </h3>
                            </li>
                        )
                    }) : null

                    }
                </Animate>
            </AnimateGroup>
        </div >
    )
}

export default DescriptSection