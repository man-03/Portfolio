package portfolio.dto;

import java.util.ArrayList;
import java.util.List;

public class AdminActivityResponseDTO {

    private Long id;
    private String activityDescription;
    private List<Long> mediaAssetIds = new ArrayList<>();

    public AdminActivityResponseDTO() {

    }

    public AdminActivityResponseDTO(Long id, String activityDescription,
                                    List<Long> mediaAssetIds) {
        this.id = id;
        this.activityDescription = activityDescription;
        this.mediaAssetIds = mediaAssetIds != null ? mediaAssetIds : new ArrayList<>();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getActivityDescription() {
        return activityDescription;
    }

    public void setActivityDescription(String activityDescription) {
        this.activityDescription = activityDescription;
    }

    public List<Long> getMediaAssetIds() {
        return mediaAssetIds;
    }

    public void setMediaAssetIds(List<Long> mediaAssetIds) {
        this.mediaAssetIds = mediaAssetIds != null ? mediaAssetIds : new ArrayList<>();
    }

    @Override
    public String toString() {
        return "AdminActivityResponseDTO [id=" + id +
                ", activityDescription=" + activityDescription +
                ", mediaAssetIds=" + mediaAssetIds + "]";
    }
}
