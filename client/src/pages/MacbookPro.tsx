import {
  HistoryIcon,
  HomeIcon,
  PauseIcon,
  PlayIcon,
  SettingsIcon,
  StopCircleIcon,
  TimerIcon,
  UserIcon,
  Volume2Icon,
  VolumeXIcon,
} from "lucide-react";
import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export const MacbookPro = (): JSX.Element => {
  // TimerIcon preset data
  const timerPresets = [
    { time: "25:00", label: "Focus Time" },
    { time: "05:00", label: "Short Break\nTime" },
    { time: "00:00", label: "Long Break\nTime" },
  ];

  // Calendar day data
  const calendarDays = [
    { day: "FRI", date: "13", isHighlighted: true },
    { day: "SAT", date: "14", isHighlighted: false },
    { day: "SUN", date: "15", isHighlighted: false },
    { day: "MON", date: "16", isHighlighted: false },
    { day: "TUE", date: "17", isHighlighted: false },
    { day: "WED", date: "18", isHighlighted: false },
  ];

  // Time slots
  const timeSlots = [
    { time: "09:00" },
    { time: "10:00" },
    { time: "11:00" },
    { time: "12:00" },
  ];

  // Navigation items
  const navItems = [
    {
      label: "Home",
      icon: <HomeIcon className="w-[23px] h-[21px]" />,
      active: true,
    },
    {
      label: "History",
      icon: <HistoryIcon className="w-[25px] h-[15px]" />,
      active: false,
    },
    {
      label: "Profile",
      icon: <UserIcon className="w-[23px] h-[23px]" />,
      active: false,
    },
    {
      label: "Settings",
      icon: <SettingsIcon className="w-5 h-5" />,
      active: false,
    },
  ];

  // Media control buttons
  const mediaControls = [
    { icon: <PlayIcon className="w-16 h-16" /> },
    { icon: <PauseIcon className="w-16 h-16" /> },
    { icon: <TimerIcon className="w-16 h-16" /> },
    { icon: <StopCircleIcon className="w-16 h-16" /> },
    { icon: <VolumeXIcon className="w-16 h-16" /> },
    { icon: <Volume2Icon className="w-16 h-16" /> },
  ];

  return (
    <div className="bg-[#0b203d] flex flex-row justify-center w-full">
      <div className="bg-[#0b203d] w-[1728px] h-[1117px] relative">
        {/* Main TimerIcon Circle */}
        <div className="absolute w-[442px] h-[442px] top-[217px] left-[300px] bg-[#0b203d] rounded-[221px] shadow-[-6.99px_-6.99px_69.94px_#ffffff80,6.99px_6.99px_69.94px_#00000040,inset_6.99px_6.99px_69.94px_#00000066,inset_-6.99px_-6.99px_69.94px_#ffffff80]">
          <div className="relative w-[312px] h-[314px] top-[35px] left-[95px]">
            <img
              className="absolute w-[186px] h-[314px] top-0 left-[126px]"
              alt="TimerIcon progress"
              src="/figmaAssets/ellipse-4.svg"
            />

            <div className="absolute w-[252px] h-[92px] top-[138px] left-0 [font-family:'Poppins',Helvetica] font-normal text-white text-6xl text-center tracking-[0] leading-[normal]">
              02:00:00
            </div>
          </div>
        </div>

        {/* Navigation Bar */}
        <div className="absolute w-[748px] h-[63px] top-16 left-[127px] bg-[#0b203d] rounded-[26.36px] overflow-hidden shadow-[0px_4px_4px_#00000040] flex items-center px-[13px] py-3 gap-[38px]">
          {navItems.map((item, index) => (
            <Button
              key={`nav-${index}`}
              variant={item.active ? "default" : "outline"}
              className={`h-[41px] ${
                index === 0
                  ? "w-[132px] bg-[#252424]"
                  : index === 1
                    ? "w-[165px]"
                    : index === 2
                      ? "w-[133px]"
                      : "w-[166px]"
              } rounded-[16.48px] border-[1.65px] border-solid ${
                item.active
                  ? "border-[#ffffff33] shadow-[0px_4px_4px_#00000080]"
                  : "border-[#ffffff33] shadow-[0px_4px_4px_#00000040]"
              } flex items-center justify-start px-4`}
            >
              <span className="flex items-center">
                {item.icon}
                <span className="ml-2 [font-family:'Poppins',Helvetica] font-normal text-white text-[24.7px]">
                  {item.label}
                </span>
              </span>
            </Button>
          ))}
        </div>

        {/* Start Session Button */}
        <img
          className="absolute w-[340px] h-[88px] top-[726px] left-[330px]"
          alt="Start Session"
          src="/figmaAssets/frame-6.svg"
        />

        {/* Media Controls */}
        <Card className="inline-flex items-center justify-center gap-8 px-10 py-[22px] absolute top-[837px] left-[188px] bg-[#0b203d] rounded-[10px] shadow-[0px_4px_4px_#00000040] border-none">
          <CardContent className="flex items-center gap-8 p-0">
            {mediaControls.map((control, index) => (
              <Button
                key={`control-${index}`}
                variant="ghost"
                className="p-0 hover:bg-transparent"
              >
                {control.icon}
              </Button>
            ))}
          </CardContent>
        </Card>

        {/* Calendar Card */}
        <Card className="absolute w-[552px] h-[534px] top-[346px] left-[1033px] bg-[#0b203d] rounded-[17.75px] overflow-hidden border border-solid border-[#0000004c] shadow-[0px_3.55px_3.55px_#00000033]">
          <CardContent className="p-0 h-full relative">
            <div className="absolute w-[104px] h-5 top-8 left-[34px] [font-family:'Poppins',Helvetica] font-normal text-white text-[22.1px] text-center tracking-[0] leading-[normal] whitespace-nowrap">
              Calendar
            </div>

            <Button
              variant="default"
              className="flex w-[77px] h-[23px] items-center justify-center gap-[11.04px] p-[11.04px] absolute top-7 left-[407px] bg-white rounded-[11.04px] text-black hover:bg-white/90"
            >
              <img
                className="relative w-[10.11px] h-[12.12px]"
                alt="Calendar icon"
                src="/figmaAssets/vector-1.svg"
              />
              <span className="relative w-fit [font-family:'Poppins',Helvetica] font-normal text-black text-[14.4px] text-center tracking-[0] leading-[normal]">
                Today
              </span>
            </Button>

            {/* Calendar Days */}
            <div className="absolute top-[97px] left-[55px] right-[55px] flex justify-between">
              {calendarDays.map((day, index) => (
                <div
                  key={`day-${index}`}
                  className={`h-[67px] text-center [font-family:'Poppins',Helvetica] font-normal ${
                    day.isHighlighted ? "text-[#42d3ff]" : "text-white"
                  } text-[14.4px] tracking-[0] leading-[normal]`}
                >
                  <span>
                    {day.day}
                    <br />
                  </span>
                  <span
                    className={`${day.isHighlighted ? "text-[#42d3ff]" : "text-white"} text-[26.5px]`}
                  >
                    {day.date}
                  </span>
                </div>
              ))}
            </div>

            <Separator className="absolute w-[444px] h-0.5 top-[194px] left-14 bg-white" />

            {/* Time Slots */}
            {timeSlots.map((slot, index) => (
              <React.Fragment key={`timeslot-${index}`}>
                <div
                  className={`absolute h-[23px] [font-family:'Poppins',Helvetica] font-normal text-white text-[15.5px] text-center tracking-[0] leading-[normal] ${
                    index === 0
                      ? "top-[264px] left-[34px]"
                      : index === 1
                        ? "top-[332px] left-9"
                        : index === 2
                          ? "top-[401px] left-[39px]"
                          : "top-[480px] left-9"
                  }`}
                >
                  {slot.time}
                </div>
                {index < timeSlots.length - 1 && (
                  <Separator
                    className={`absolute w-[425px] h-px ${
                      index === 0
                        ? "top-[280px] left-20"
                        : index === 1
                          ? "top-[356px] left-[77px]"
                          : index === 2
                            ? "top-[425px] left-[77px]"
                            : "top-[502px] left-[77px]"
                    } bg-white`}
                  />
                )}
              </React.Fragment>
            ))}
            <Separator className="absolute w-[425px] h-px top-[502px] left-[77px] bg-white" />
          </CardContent>
        </Card>

        {/* TimerIcon Preset Cards */}
        {timerPresets.map((preset, index) => (
          <Card
            key={`preset-${index}`}
            className={`absolute w-[130px] h-[184px] top-[143px] ${
              index === 0
                ? "left-[1072px]"
                : index === 1
                  ? "left-[1251px]"
                  : "left-[1430px]"
            } bg-white rounded-[11.58px] overflow-hidden border border-solid border-[#0000004c] shadow-[0px_2.89px_7.23px_1.45px_#00000033]`}
          >
            <CardContent className="p-0">
              <div className="relative h-[289px] bg-[#0b203d]">
                <div className="absolute w-[82px] h-[82px] top-[19px] left-6 rounded-[41.06px] border-[1.27px] border-solid border-[#42d3ff] flex items-center justify-center">
                  <div className="[font-family:'Inter',Helvetica] font-light text-[#42d3ff] text-[23.2px] tracking-[0] leading-[normal]">
                    {preset.time}
                  </div>
                </div>

                <div
                  className={`absolute ${
                    index === 0
                      ? "top-36 left-[29px]"
                      : "top-[133px] left-[33px]"
                  } [font-family:'Inter',Helvetica] font-normal text-white text-[11.6px] tracking-[0] leading-[normal] text-center whitespace-pre-line`}
                >
                  {preset.label}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
