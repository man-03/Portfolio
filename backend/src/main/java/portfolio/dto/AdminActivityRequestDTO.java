package portfolio.dto;

import java.util.ArrayList;
import java.util.List;

public class AdminActivityRequestDTO {

    private String activityDescription;
    private List<Long> mediaAssetIds = new ArrayList<>();

    public AdminActivityRequestDTO() {

    }

    public AdminActivityRequestDTO(String activityDescription, List<Long> mediaAssetIds) {
        this.activityDescription = activityDescription;
        this.mediaAssetIds = mediaAssetIds != null ? mediaAssetIds : new ArrayList<>();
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
        return "AdminActivityRequestDTO [activityDescription=" + activityDescription +
                ", mediaAssetIds=" + mediaAssetIds + "]";
    }
}
