package com.example.Local_loop_backend.service.impl;

import com.example.Local_loop_backend.exception.GeocodingException;
import com.example.Local_loop_backend.service.GeocodingService;
import org.json.JSONObject;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
public class GeocodingServiceImpl implements GeocodingService {

    private static final String API_KEY = "AIzaSyDVtmwhoalPiaWwb9TMJ4b57g6orylkRRE";

    @Override
    public double[] getLatLong(String fullAddress) {

        try {
            String url = "https://maps.googleapis.com/maps/api/geocode/json?address=" +
                    java.net.URLEncoder.encode(fullAddress, "UTF-8") +
                    "&key=" + API_KEY;

            RestTemplate restTemplate = new RestTemplate();
            String response = restTemplate.getForObject(url, String.class);

            JSONObject json = new JSONObject(response);

            // If API status NOT OK → throw error
            String status = json.getString("status");
            if (!"OK".equals(status)) {
                throw new GeocodingException("Unable to fetch coordinates. Status: " + status);
            }

            JSONObject location = json.getJSONArray("results")
                    .getJSONObject(0)
                    .getJSONObject("geometry")
                    .getJSONObject("location");

            return new double[]{
                    location.getDouble("lat"),
                    location.getDouble("lng")
            };

        } catch (Exception e) {
            throw new GeocodingException("Geocoding failed: " + e.getMessage());
        }
    }
}