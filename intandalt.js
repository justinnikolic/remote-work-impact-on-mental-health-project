d3.csv("Impact_of_Remote_Work_on_Mental_Health.csv").then(function (data) {
    // Preprocessing the data
    data.forEach(d => {
        d.Work_Life_Balance_Rating = +d.Work_Life_Balance_Rating;
        d.Age = +d.Age;
    });

    // Define age groups
    const ageRanges = ["<25", "25-34", "35-44", "45-54", "55+"];
    const workLocations = [...new Set(data.map(d => d.Work_Location))];

    data.forEach(d => {
        d.Age_Group = d.Age < 25 ? "<25" :
                      d.Age <= 34 ? "25-34" :
                      d.Age <= 44 ? "35-44" :
                      d.Age <= 54 ? "45-54" : "55+";
    });

    // Setting up dimensions and margins
    const margin = { top: 50, right: 50, bottom: 100, left: 100 },
        width = 800 - margin.left - margin.right,
        height = 500 - margin.top - margin.bottom;

    // Creating SVG container 
    const svg = d3.select("#scatter-container")
        .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
        .append("g")
        .attr("transform", `translate(${margin.left}, ${margin.top})`);

    // Scales
    const x = d3.scaleBand().range([0, width]).padding(0.2);
    const y = d3.scaleLinear().range([height, 0]);
    const color = d3.scaleSequential(d3.interpolateBlues).domain([-1, ageRanges.length]);

    // Axes
    const xAxis = svg.append("g").attr("transform", `translate(0, ${height})`);
    const yAxis = svg.append("g");

    // Labeling the axis
    svg.append("text")
        .attr("x", width / 2)
        .attr("y", height + 50)
        .attr("text-anchor", "middle")
        .attr("font-size", "14px")
        .text("Industry");

    svg.append("text")
        .attr("x", -height / 2)
        .attr("y", -50)
        .attr("text-anchor", "middle")
        .attr("transform", "rotate(-90)")
        .attr("font-size", "14px")
        .text("Average Work-Life Balance Rating");

    // Setting up tooltip 
    const tooltip = d3.select("body").append("div")
        .style("position", "absolute")
        .style("background-color", "white")
        .style("border", "1px solid #ccc")
        .style("border-radius", "5px")
        .style("padding", "5px 10px")
        .style("font-size", "12px")
        .style("visibility", "hidden");

    // Title
    const title = svg.append("text")
        .attr("x", width / 2)
        .attr("y", -20)
        .attr("text-anchor", "middle")
        .attr("font-size", "16px");

    // Calculate averages for age groups and work location
    function calculateAverages(selectedAgeGroup, selectedWorkLocation) {
        const filteredData = data.filter(d => d.Age_Group === selectedAgeGroup && d.Work_Location === selectedWorkLocation);

        const groupedData = d3.rollups(
            filteredData,
            v => d3.mean(v, d => d.Work_Life_Balance_Rating),
            d => d.Industry
        );

        // Transforming data into a flat array for easier visualization
        return groupedData.map(([industry, average]) => ({
            Industry: industry,
            Average: average || 0 
        }));
    }

    //  Updating the bar chart
    function updateChart(selectedAgeGroup, selectedWorkLocation) {
        const averages = calculateAverages(selectedAgeGroup, selectedWorkLocation);

        // Updating scales
        x.domain(averages.map(d => d.Industry));
        y.domain([0, 5]);

        // Updating axes
        xAxis.transition().call(d3.axisBottom(x));
        yAxis.transition().call(d3.axisLeft(y));

        const bars = svg.selectAll(".bar").data(averages, d => d.Industry);

        // Entering new bars
        bars.enter()
            .append("rect")
            .attr("class", "bar")
            .attr("x", d => x(d.Industry))
            .attr("y", d => y(d.Average))
            .attr("width", x.bandwidth())
            .attr("height", d => height - y(d.Average))
            .attr("fill", color(ageRanges.indexOf(selectedAgeGroup)))
            .on("mouseover", function (event, d) {
                tooltip.style("visibility", "visible")
                    .html(`Industry: <strong>${d.Industry}</strong><br>Rating: <strong>${d.Average.toFixed(2)}</strong>`)
                    .style("left", `${event.pageX + 10}px`)
                    .style("top", `${event.pageY - 20}px`);
                d3.select(this).attr("stroke", "#000").attr("stroke-width", 1.5);
            })
            .on("mousemove", function (event) {
                tooltip.style("left", `${event.pageX + 10}px`)
                    .style("top", `${event.pageY - 20}px`);
            })
            .on("mouseout", function () {
                tooltip.style("visibility", "hidden");
                d3.select(this).attr("stroke", "none");
            })
            .merge(bars) 
            .transition()
            .attr("x", d => x(d.Industry))
            .attr("y", d => y(d.Average))
            .attr("width", x.bandwidth())
            .attr("height", d => height - y(d.Average))
            .attr("fill", color(ageRanges.indexOf(selectedAgeGroup)));

        // Removing old bars
        bars.exit().remove();

        // Updating title
        title.text(`Work-Life Balance Ratings for Age Group ${selectedAgeGroup} (${selectedWorkLocation})`);
    }

    // Dropdown for age group selection 
    const controls = d3.select("#scatter-container").append("div").attr("id", "controls");

    controls.append("label").text("Select Age Group: ");
    const ageSelect = controls.append("select").attr("id", "ageSelect");
    ageSelect.selectAll("option")
        .data(ageRanges)
        .enter()
        .append("option")
        .text(d => d);

    controls.append("label").text(" Select Work Location: ");
    const workLocationSelect = controls.append("select").attr("id", "workLocationSelect");
    workLocationSelect.selectAll("option")
        .data(workLocations)
        .enter()
        .append("option")
        .text(d => d);

    // Initial chart rendering
    updateChart("<25", workLocations[0]);

    ageSelect.on("change", function () {
        updateChart(this.value, workLocationSelect.property("value"));
    });

    workLocationSelect.on("change", function () {
        updateChart(ageSelect.property("value"), this.value);
    });
});
