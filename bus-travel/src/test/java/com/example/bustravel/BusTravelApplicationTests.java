package com.example.bustravel;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.hamcrest.Matchers.containsString;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("h2")
class BusTravelApplicationTests {
    @Autowired private MockMvc mvc;

    @Test void contextLoads() { }

    @Test void createAndReadBooking() throws Exception {
        String payload = bookingJson("Riya Shetty", "KA-19-1234", 12);
        mvc.perform(post("/api/v1/bus-bookings").contentType(MediaType.APPLICATION_JSON).content(payload))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.bookingId").isNumber())
            .andExpect(jsonPath("$.passengerName").value("Riya Shetty"));
        mvc.perform(get("/api/v1/bus-bookings")).andExpect(status().isOk())
            .andExpect(content().string(containsString("KA-19-1234")));
    }

    @Test void rejectsSameSourceAndDestination() throws Exception {
        mvc.perform(post("/api/v1/bus-bookings").contentType(MediaType.APPLICATION_JSON)
            .content(bookingJson("Riya", "KA-19-0001", 4)))
            .andExpect(status().isBadRequest()).andExpect(jsonPath("$.message").value("Source and destination must be different."));
    }

    @Test void rejectsDuplicateSeatForSameBusAndDate() throws Exception {
        String payload = bookingJson("Riya", "KA-19-0002", 9);
        mvc.perform(post("/api/v1/bus-bookings").contentType(MediaType.APPLICATION_JSON).content(payload)).andExpect(status().isCreated());
        mvc.perform(post("/api/v1/bus-bookings").contentType(MediaType.APPLICATION_JSON)
            .content(bookingJson("Asha", "KA-19-0002", 9))).andExpect(status().isBadRequest());
    }

    @Test void deleteReturnsNoContent() throws Exception {
        String result = mvc.perform(post("/api/v1/bus-bookings").contentType(MediaType.APPLICATION_JSON)
            .content(bookingJson("Meera", "KA-19-0003", 6))).andExpect(status().isCreated())
            .andReturn().getResponse().getContentAsString();
        int id = com.fasterxml.jackson.databind.json.JsonMapper.builder().build().readTree(result).get("bookingId").asInt();
        mvc.perform(delete("/api/v1/bus-bookings/" + id)).andExpect(status().isNoContent());
        mvc.perform(get("/api/v1/bus-bookings/" + id)).andExpect(status().isNotFound());
    }


    @Test void updateAndReportEndpointsWork() throws Exception {
        String result = mvc.perform(post("/api/v1/bus-bookings").contentType(MediaType.APPLICATION_JSON)
            .content(bookingJson("Nisha Rao", "KA-19-5555", 21)))
            .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        int id = com.fasterxml.jackson.databind.json.JsonMapper.builder().build().readTree(result).get("bookingId").asInt();
        String updated = bookingJson("Nisha Rao", "KA-19-5555", 22);
        mvc.perform(put("/api/v1/bus-bookings/" + id).contentType(MediaType.APPLICATION_JSON).content(updated))
            .andExpect(status().isOk()).andExpect(jsonPath("$.seatNumber").value(22));
        mvc.perform(get("/api/v1/bus-bookings/reports/route").param("source", "mysuru").param("dest", "bengaluru"))
            .andExpect(status().isOk()).andExpect(content().string(containsString("\"bookingId\":" + id)));
        mvc.perform(get("/api/v1/bus-bookings/reports/date").param("travelDate", LocalDate.now().plusDays(3).toString()))
            .andExpect(status().isOk()).andExpect(content().string(containsString("\"bookingId\":" + id)));
        mvc.perform(get("/api/v1/bus-bookings/reports/passenger").param("passengerName", "nisha rao"))
            .andExpect(status().isOk()).andExpect(content().string(containsString("\"bookingId\":" + id)));
    }

    @Test void rejectsSeatOutsideAllowedRange() throws Exception {
        mvc.perform(post("/api/v1/bus-bookings").contentType(MediaType.APPLICATION_JSON)
            .content(bookingJson("Riya", "KA-19-9999", 51)))
            .andExpect(status().isBadRequest());
    }


    @Test void rejectsNumericPassengerName() throws Exception {
        String invalid = bookingJson("12345", "KA-19-7777", 14);
        mvc.perform(post("/api/v1/bus-bookings").contentType(MediaType.APPLICATION_JSON).content(invalid))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.errors.passengerName").value(containsString("Not applicable")));
    }

    private String bookingJson(String passenger, String bus, int seat) {
        return "{\"passengerName\":\"" + passenger + "\",\"busNumber\":\"" + bus + "\",\"source\":\"Mysuru\",\"destination\":\"Bengaluru\",\"travelDate\":\"" + LocalDate.now().plusDays(3) + "\",\"seatNumber\":" + seat + ",\"ticketFare\":450.00}";
    }
}
