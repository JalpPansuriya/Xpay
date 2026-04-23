import React, { useEffect, useRef, useState } from 'react';
import CountUp from 'react-countup';

/**
 * Animates a number value with count-up effect when it changes.
 * Duration: 0.7s
 */
const AnimatedNumber = ({
    value,
    prefix = '',
    suffix = '',
    decimals = 2,
    duration = 0.7,
    className = '',
}) => {
    const prevValue = useRef(0);
    const [start, setStart] = useState(0);

    useEffect(() => {
        setStart(prevValue.current);
        prevValue.current = value;
    }, [value]);

    return (
        <span className={className}>
            {prefix}
            <CountUp
                start={start}
                end={value}
                duration={duration}
                decimals={decimals}
                separator=","
                useEasing
                preserveValue
            />
            {suffix}
        </span>
    );
};

export default AnimatedNumber;
